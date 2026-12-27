import type { Payload } from 'payload'

export async function enqueueProductRevalidation(
  payload: Payload,
  productId: string | number,
  event: string,
) {
  const tags = ['products', `product-id:${productId}`, 'home']
  try {
    await payload.create({
      collection: 'webhook-deliveries',
      data: {
        target: 'site',
        event,
        tags,
        payload: { tags, productId, event },
        status: 'pending',
        attempts: 0,
        nextAttemptAt: new Date().toISOString(),
      },
      overrideAccess: true,
    })
  } catch (error) {
    payload.logger.error({ err: error }, 'Failed to enqueue product revalidation')
  }
}

export async function resolveVariantProductId(
  payload: Payload,
  variant: unknown,
): Promise<string | number | null> {
  const id = typeof variant === 'object' && variant !== null ? (variant as { id?: string | number }).id : variant
  if (!id) return null
  try {
    const doc = await payload.findByID({
      collection: 'product-variants',
      id: id as string | number,
      depth: 0,
      overrideAccess: true,
      disableErrors: true,
    })
    if (!doc) return null
    const product = doc.product
    return typeof product === 'object' && product !== null ? product.id : product ?? null
  } catch {
    return null
  }
}
