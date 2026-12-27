import Link from 'next/link'
import React from 'react'

import { roleLabels, type Role } from '../../access/roles'

type PropTypes = {
  user?: null | { email?: null | string; name?: null | string; role?: null | Role }
}

const QUICK_LINKS = [
  { hint: 'کاتالوگ و مشخصات', href: '/admin/collections/products', label: 'محصولات' },
  { hint: 'ساختار درختی', href: '/admin/collections/categories', label: 'دسته‌بندی‌ها' },
  { hint: 'برندهای همکار', href: '/admin/collections/brands', label: 'برندها' },
  { hint: 'محتوای وبلاگ', href: '/admin/collections/articles', label: 'مقالات' },
  { hint: 'تماس‌های دریافتی', href: '/admin/collections/contact-submissions', label: 'صندوق پیام‌ها' },
  { hint: 'تماس، سئو، Geo', href: '/admin/globals/site-settings', label: 'تنظیمات سایت' },
]

/**
 * Welcome banner rendered above the default dashboard widgets via
 * `admin.components.beforeDashboard`.
 */
export function DashboardHero({ user }: PropTypes) {
  const name = user?.name?.trim() || user?.email || 'کاربر'
  const role = user?.role ? (roleLabels[user.role] ?? user.role) : '—'

  return (
    <section
      className="anbs-ui mb-6 overflow-hidden rounded-[14px] bg-[linear-gradient(135deg,#0f1f2e,#16324e_55%,#1a5d8f)] p-6 text-white shadow-[0_14px_34px_-18px_rgba(11,23,37,0.8)]"
      dir="rtl"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8ba1b9]">
            پنل مدیریت آذرخش
          </p>
          <h1 className="mt-2 text-[22px] font-bold leading-tight text-white">
            خوش آمدید، {name}
          </h1>
          <p className="mt-1 text-[13px] text-[#c3d0e0]">
            نقش شما: <span className="font-semibold text-white">{role}</span>
          </p>
        </div>
        <span className="dz-badge dz-badge-accent dz-badge-lg font-bold">ANBS</span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {QUICK_LINKS.map((item) => (
          <Link
            className="group block rounded-[10px] border border-white/10 bg-white/5 px-3 py-3 no-underline transition-colors hover:border-[#e2700f]/60 hover:bg-white/10"
            href={item.href}
            key={item.href}
          >
            <span className="block text-[13px] font-semibold text-white">{item.label}</span>
            <span className="mt-0.5 block text-[11px] text-[#9fb3c6]">{item.hint}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default DashboardHero
