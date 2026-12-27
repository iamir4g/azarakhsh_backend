import React from 'react'

/**
 * Brand lockup for the auth screens (login, forgot/reset password, create-first-user).
 * Registered via `admin.components.graphics.Logo`, which renders inside Payload's
 * centred `.login__brand` wrapper.
 */
export function Logo() {
  return (
    <div className="anbs-ui flex flex-col items-center gap-3" dir="rtl">
      <span className="flex h-[58px] w-[58px] items-center justify-center rounded-[15px] bg-[#0f1f2e] shadow-[0_10px_24px_-10px_rgba(11,23,37,0.65)]">
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
          <path d="M16 1.6 29 8.8v14.4L16 30.4 3 23.2V8.8Z" fill="#e2700f" />
          <path d="M17.7 6.4 9.6 17.6h5.2L13.4 25.8 22.6 14.2h-5.5Z" fill="#0f1f2e" />
        </svg>
      </span>
      <span className="flex flex-col items-center gap-1 text-center">
        <strong className="text-[18px] font-bold leading-tight text-[#16324e]">
          آذرخش نیروی بنیان صنعت
        </strong>
        <small className="text-[11px] font-medium tracking-[0.14em] text-[#8ba1b9]">
          ANBS GROUP · ADMIN
        </small>
      </span>
    </div>
  )
}

export default Logo
