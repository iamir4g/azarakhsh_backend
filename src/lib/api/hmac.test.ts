import { describe, expect, it } from 'vitest'

import { signPayload, verifySignature } from './hmac'

describe('hmac', () => {
  it('signs as sha256 hex and verifies', () => {
    const secret = 's3cret'
    const body = '{"tags":["products"]}'
    const signature = signPayload(secret, body)
    expect(signature).toMatch(/^sha256=[0-9a-f]{64}$/)
    expect(verifySignature(secret, body, signature)).toBe(true)
  })

  it('rejects wrong signature, body or empty secret', () => {
    const body = '{"a":1}'
    const signature = signPayload('k', body)
    expect(verifySignature('k', '{"a":2}', signature)).toBe(false)
    expect(verifySignature('other', body, signature)).toBe(false)
    expect(verifySignature('k', body, null)).toBe(false)
    expect(verifySignature('', body, signature)).toBe(false)
  })
})
