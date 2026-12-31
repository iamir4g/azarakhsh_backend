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
