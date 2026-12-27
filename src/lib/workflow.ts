import { APIError, type CollectionAfterChangeHook, type CollectionBeforeChangeHook } from 'payload'

import { hasRole, type Role } from '../access/roles'
import { DEFAULT_LOCALE, LOCALE_META, LOCALES, type Locale } from './constants'

export type WorkflowOptions = {
  collection: string
  /** Roles allowed to publish even without being a reviewer. */
  publishRoles: readonly Role[]
  /** Roles allowed to approve content (can publish directly). */
  reviewerRoles: readonly Role[]
  /** Localized paths that must be filled for all locales before publishing. */
  requiredPaths: string[]
  /** Build public path for a slug/locale, used for slug-change redirects. */
  publicPath?: (slug: string, locale: Locale) => string
  /** Cache tags affected by a published change. */
  tags?: (doc: Record<string, unknown>) => string[]
}

function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim().length === 0
  if (Array.isArray(value)) {
    return value.length === 0 || value.every((item) => isEmptyValue(item))
  }
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>
    // Lexical rich text: a single empty paragraph counts as empty.
    if ('root' in obj) {
      const root = obj.root as { children?: Array<Record<string, unknown>> } | undefined
      const children = root?.children
      if (!Array.isArray(children) || children.length === 0) return true
      return children.every((child) => isEmptyValue(child))
    }
    return Object.keys(obj).length === 0
  }
  return false
}

function getValuesAtPath(doc: unknown, path: string): unknown[] {
  const segments = path.split('.')
  const walk = (value: unknown, index: number): unknown[] => {
    if (index === segments.length) return [value]
    const segment = segments[index]
    if (segment === '*') {
      if (!Array.isArray(value)) return []
      return value.flatMap((item) => walk(item, index + 1))
    }
    if (value === null || typeof value !== 'object') return []
    return walk((value as Record<string, unknown>)[segment], index + 1)
  }
  return walk(doc, 0)
}

function getFirstValueAtPath(doc: unknown, path: string): string | undefined {
  if (!doc || typeof doc !== 'object') return undefined
  const value = (doc as Record<string, unknown>)[path]
  return typeof value === 'string' ? value : undefined
}

async function getStoredSlugs(
  payload: NonNullable<Parameters<CollectionBeforeChangeHook>[0]['req']['payload']>,
  collection: string,
  id: string | number,
  req: Parameters<CollectionBeforeChangeHook>[0]['req'],
): Promise<Partial<Record<Locale, string>>> {
  const result: Partial<Record<Locale, string>> = {}
  const all = (await payload.findByID({
    collection: collection as never,
    id,
    locale: 'all',
    draft: true,
    depth: 0,
    overrideAccess: true,
    disableErrors: true,
    req,
  })) as Record<string, unknown> | null
  if (!all) return result
  const slug = all.slug as Record<string, unknown> | string | undefined
  if (typeof slug === 'string') {
    result[DEFAULT_LOCALE] = slug
  } else if (slug && typeof slug === 'object') {
    for (const locale of LOCALES) {
      const value = (slug as Record<string, unknown>)[locale]
      if (typeof value === 'string') result[locale] = value
    }
  }
  return result
}

export const workflowBeforeChange = (options: WorkflowOptions): CollectionBeforeChangeHook => {
  return async ({ data, originalDoc, req, operation }) => {
    const payload = req.payload
    const user = req.user
    const isSystem = !user
    const currentLocale = (LOCALES as readonly string[]).includes(String(req.locale))
      ? (req.locale as Locale)
      : DEFAULT_LOCALE

    const id = originalDoc?.id as string | number | undefined
    const wantsPublish = data._status === 'published'

    // ---- 1. Workflow / publish permissions ----
    if (!isSystem) {
      const canReview = hasRole(user, options.reviewerRoles)
      const canPublish = hasRole(user, options.publishRoles)

      if (data.reviewStatus === 'approved' && !canReview) {
        throw new APIError('فقط نقش‌های بازبین می‌توانند محتوا را تأیید کنند.', 403)
      }
      if (wantsPublish && !canPublish) {
        throw new APIError('شما اجازه انتشار این محتوا را ندارید؛ آن را برای بازبینی ارسال کنید.', 403)
      }

      if (wantsPublish && canReview) {
        data.reviewStatus = 'approved'
        data.reviewedBy = user.id
        data.reviewedAt = new Date().toISOString()
        data.publishedBy = user.id
        data.publishedAt = new Date().toISOString()
      } else if (wantsPublish) {
        // e.g. catalog-manager with publish rights but not a reviewer
        data.reviewStatus = 'approved'
        data.publishedBy = user.id
        data.publishedAt = new Date().toISOString()
      }

      if (data.reviewStatus === 'in_review' && originalDoc?.reviewStatus !== 'in_review') {
        data.submittedBy = user.id
        data.submittedAt = new Date().toISOString()
      }
      if (data.reviewStatus === 'draft' && originalDoc?.reviewStatus && originalDoc.reviewStatus !== 'draft') {
        data.submittedBy = null
        data.submittedAt = null
        data.reviewedBy = null
        data.reviewedAt = null
      }
    }

    // ---- 2. Capture old slugs for redirects ----
    if (id) {
      try {
        const oldSlugs = await getStoredSlugs(payload, options.collection, id, req)
        ;(req.context as Record<string, unknown>)._oldSlugs = oldSlugs
      } catch {
        // ignore: redirects are best-effort
      }
    }

    // ---- 3. Required localization + unique slugs ----
    const storedByLocale: Partial<Record<Locale, Record<string, unknown>>> = {}
    if (id && (wantsPublish || data.slug !== undefined)) {
      for (const locale of LOCALES) {
        const stored = (await payload.findByID({
          collection: options.collection as never,
          id,
          locale,
          draft: true,
          depth: 0,
          overrideAccess: true,
          disableErrors: true,
          req,
        })) as Record<string, unknown> | null
        storedByLocale[locale] = stored ?? {}
      }
    }

    if (wantsPublish) {
      const missing: string[] = []
      for (const locale of LOCALES) {
        const docForLocale: Record<string, unknown> =
          locale === currentLocale
            ? { ...(storedByLocale[locale] ?? {}), ...data }
            : { ...(storedByLocale[locale] ?? {}) }

        const realMissing =
          locale !== currentLocale && !id
            ? options.requiredPaths
            : options.requiredPaths.filter((path) => {
                const values = getValuesAtPath(docForLocale, path)
                // Wildcard paths validate items only when the array has items.
                if (values.length === 0) return !path.includes('*')
                return values.some((value) => isEmptyValue(value))
              })

        if (realMissing.length > 0) {
          missing.push(`${LOCALE_META[locale].label} (${locale}): ${realMissing.join(' ، ')}`)
        }
      }

      if (missing.length > 0) {
        throw new APIError(
          `برای انتشار، همه زبان‌ها باید تکمیل باشند. فیلدهای ناقص → ${missing.join(' | ')}`,
          400,
        )
      }
    }

    // Unique slug per locale (checks drafts and published docs)
    if (data.slug !== undefined || operation === 'create') {
      for (const locale of LOCALES) {
        const candidate =
          locale === currentLocale
            ? (data.slug as string | undefined)
            : (storedByLocale[locale]?.slug as string | undefined)
        if (!candidate) continue
        const existing = await payload.find({
          collection: options.collection as never,
          locale,
          where: { slug: { equals: candidate } },
          limit: 5,
          draft: true,
          depth: 0,
          overrideAccess: true,
          pagination: false,
          req,
        })
        const conflict = existing.docs.find(
          (doc) => String((doc as Record<string, unknown>).id) !== String(id),
        )
        if (conflict) {
          throw new APIError(
            `اسلاگ «${candidate}» برای زبان ${LOCALE_META[locale].label} قبلاً استفاده شده است.`,
            400,
          )
        }
      }
    }

    return data
  }
}

export const workflowAfterChange = (options: WorkflowOptions): CollectionAfterChangeHook => {
  return async ({ doc, req, operation }) => {
    const payload = req.payload
    const record = doc as Record<string, unknown>
    const currentLocale = (LOCALES as readonly string[]).includes(String(req.locale))
      ? (req.locale as Locale)
      : DEFAULT_LOCALE

    // ---- 1. Redirect on slug change of a published document ----
    if (
      options.publicPath &&
      operation === 'update' &&
      record._status === 'published' &&
      typeof record.slug === 'string'
    ) {
      const oldSlugs = (req.context as Record<string, unknown>)._oldSlugs as
        | Partial<Record<Locale, string>>
        | undefined
      const oldSlug = oldSlugs?.[currentLocale]
      if (oldSlug && oldSlug !== record.slug) {
        const fromPath = options.publicPath(oldSlug, currentLocale)
        const toPath = options.publicPath(record.slug, currentLocale)
        try {
          const existing = await payload.find({
            collection: 'redirects',
            where: { fromPath: { equals: fromPath } },
            limit: 1,
            depth: 0,
            overrideAccess: true,
          })
          if (existing.docs.length > 0) {
            await payload.update({
              collection: 'redirects',
              id: existing.docs[0].id,
              data: { toPath, statusCode: '301', active: true },
              overrideAccess: true,
            })
          } else {
            await payload.create({
              collection: 'redirects',
              data: { fromPath, toPath, statusCode: '301', locale: currentLocale, active: true },
              overrideAccess: true,
            })
          }
        } catch (error) {
          req.payload.logger.error({ err: error }, 'Failed to create redirect for slug change')
        }
      }
    }

    // ---- 2. Webhook delivery for cache revalidation ----
    if (record._status === 'published' && options.tags) {
      const tags = options.tags(record)
      try {
        await payload.create({
          collection: 'webhook-deliveries',
          data: {
            target: 'site',
            event: `${options.collection}.published`,
            tags,
            payload: {
              tags,
              collection: options.collection,
              id: record.id,
              slug: record.slug,
              locale: currentLocale,
            },
            status: 'pending',
            attempts: 0,
            nextAttemptAt: new Date().toISOString(),
          },
          overrideAccess: true,
          req,
        })
      } catch (error) {
        req.payload.logger.error({ err: error }, 'Failed to enqueue webhook delivery')
      }
    }

    return doc
  }
}
