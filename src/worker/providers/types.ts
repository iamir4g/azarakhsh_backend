export type SendResult = {
  ok: boolean
  /** When true the failure is permanent (no retry). */
  permanent?: boolean
  /** Channel is not configured; row should be closed as `skipped`. */
  skipped?: boolean
  error?: string
  retryAfterSeconds?: number
  providerMessageId?: string
}

export type ContactSnapshot = {
  id?: string | number
  name?: string | null
  phone?: string | null
  email?: string | null
  subject?: string | null
  message?: string | null
  locale?: string | null
  country?: string | null
  city?: string | null
  sourcePage?: string | null
}
