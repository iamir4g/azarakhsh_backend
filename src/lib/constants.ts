import { ADMIN_PANEL_ROLES } from '../access/roles'

export const LOCALES = ['fa', 'en', 'ar', 'af'] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'fa'

export const LOCALE_META: Record<
  Locale,
  { label: string; hreflang: string; htmlLang: string; dir: 'rtl' | 'ltr' }
> = {
  fa: { label: 'فارسی', hreflang: 'fa-IR', htmlLang: 'fa', dir: 'rtl' },
  en: { label: 'English', hreflang: 'en', htmlLang: 'en', dir: 'ltr' },
  ar: { label: 'العربية', hreflang: 'ar', htmlLang: 'ar', dir: 'rtl' },
  af: { label: 'دری', hreflang: 'fa-AF', htmlLang: 'fa-AF', dir: 'rtl' },
}

export const CHANNELS = ['site', 'shop'] as const
export type Channel = (typeof CHANNELS)[number]

export const CURRENCIES = ['IRR', 'AFN', 'USD'] as const
export type Currency = (typeof CURRENCIES)[number]

export const WORKFLOW_STATUSES = ['draft', 'in_review', 'approved'] as const
export type WorkflowStatus = (typeof WORKFLOW_STATUSES)[number]

export { ADMIN_PANEL_ROLES }

export const API_PREFIX = '/api/v1'

export function getSiteOrigins(): string[] {
  return (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}
