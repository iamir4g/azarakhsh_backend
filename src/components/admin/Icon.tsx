import React from 'react'

/**
 * Compact brand mark shown in the admin header.
 * Registered via `admin.components.graphics.Icon`, which replaces Payload's own
 * icon inside the (inline) step-nav home link — hence inline elements only.
 */
export function Icon() {
  return (
    <span className="inline-flex items-center gap-1.5 align-middle">
      <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
        <path d="M16 1.6 29 8.8v14.4L16 30.4 3 23.2V8.8Z" fill="#16324e" />
        <path d="M17.7 6.4 9.6 17.6h5.2L13.4 25.8 22.6 14.2h-5.5Z" fill="#e2700f" />
      </svg>
      <strong className="text-[13px] font-extrabold tracking-tight text-[#16324e]">ANBS</strong>
    </span>
  )
}

export default Icon
