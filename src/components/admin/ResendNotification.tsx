'use client'

import { useDocumentInfo } from '@payloadcms/ui'
import React, { useState } from 'react'

type State = 'idle' | 'loading' | 'done' | 'error'

export function ResendNotification() {
  const { id } = useDocumentInfo()
  const [state, setState] = useState<State>('idle')
  const [message, setMessage] = useState('')

  async function resend() {
    if (!id) return
    setState('loading')
    setMessage('')
    try {
      const response = await fetch(`/api/contact-submissions/${id}/resend`, {
        method: 'POST',
        credentials: 'include',
      })
      const json = (await response.json().catch(() => ({}))) as {
        queued?: number
        error?: string
        errors?: Array<{ message?: string }>
      }
      if (!response.ok) {
        throw new Error(json?.errors?.[0]?.message || json?.error || `HTTP ${response.status}`)
      }
      setState('done')
      setMessage(`اعلان‌ها در صف قرار گرفتند (${json.queued ?? 0} ردیف).`)
    } catch (error) {
      setState('error')
      setMessage(error instanceof Error ? error.message : 'ارسال مجدد ناموفق بود.')
    }
  }

  return (
    <div style={{ margin: '16px 0' }}>
      <button
        type="button"
        onClick={resend}
        disabled={!id || state === 'loading'}
        style={{
          padding: '8px 16px',
          borderRadius: 6,
          border: '1px solid currentColor',
          background: 'transparent',
          cursor: !id || state === 'loading' ? 'not-allowed' : 'pointer',
          opacity: !id || state === 'loading' ? 0.6 : 1,
        }}
      >
        {state === 'loading' ? 'در حال ساخت ردیف‌های اعلان…' : 'ارسال مجدد اعلان'}
      </button>
      {message ? (
        <p style={{ marginTop: 8, fontSize: 13, color: state === 'error' ? '#b91c1c' : 'inherit' }}>
          {message}
        </p>
      ) : (
        <p style={{ marginTop: 8, fontSize: 12, opacity: 0.7 }}>
          پس از ذخیره پیام، ردیف‌های جدید در صف اعلان (تلگرام/پیامک/ایمیل/وبهوک) ساخته می‌شود.
        </p>
      )}
    </div>
  )
}
