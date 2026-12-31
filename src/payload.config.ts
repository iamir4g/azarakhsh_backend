import 'dotenv/config'

import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { ArticleCategories } from './collections/ArticleCategories'
import { Articles } from './collections/Articles'
import { AuditLog } from './collections/AuditLog'
import { Brands } from './collections/Brands'
import { Carts } from './collections/Carts'
import { Categories } from './collections/Categories'
import { ContactSubmissions } from './collections/ContactSubmissions'
import { Coupons } from './collections/Coupons'
import { CustomerAddresses } from './collections/CustomerAddresses'
import { Customers } from './collections/Customers'
import { Invoices } from './collections/Invoices'
import { Media } from './collections/Media'
import { NotificationOutbox } from './collections/NotificationOutbox'
import { Notifications } from './collections/Notifications'
import { Orders } from './collections/Orders'
import { Payments } from './collections/Payments'
import { Products } from './collections/Products'
import { Redirects } from './collections/Redirects'
import { SearchSynonyms } from './collections/SearchSynonyms'
import { ShippingMethods } from './collections/ShippingMethods'
import { ShippingZones } from './collections/ShippingZones'
import { StockMovements } from './collections/StockMovements'
import { Tags } from './collections/Tags'
import { Users } from './collections/Users'
import { WebhookDeliveries } from './collections/WebhookDeliveries'
import { ShopSettings } from './globals/ShopSettings'
import { SiteSettings } from './globals/SiteSettings'
import { LOCALES } from './lib/constants'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const corsOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

export default buildConfig({
  serverURL: process.env.SERVER_URL || 'http://localhost:3001',
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' — ANBS',
    },
    components: {
      beforeDashboard: ['/components/admin/DashboardHero#DashboardHero'],
      graphics: {
        Icon: '/components/admin/Icon#Icon',
        Logo: '/components/admin/Logo#Logo',
      },
    },
  },
  collections: [
    Users,
    Media,
    Brands,
    Categories,
    Products,
    Articles,
    ArticleCategories,
    Tags,
    ContactSubmissions,
    NotificationOutbox,
    WebhookDeliveries,
    Redirects,
    // ---- فروشگاه ----
    Customers,
    CustomerAddresses,
    Carts,
    Orders,
    Payments,
    Invoices,
    ShippingZones,
    ShippingMethods,
    Coupons,
    StockMovements,
    SearchSynonyms,
    Notifications,
    AuditLog,
  ],
  globals: [SiteSettings, ShopSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  localization: {
    locales: [...LOCALES],
    defaultLocale: 'fa',
    fallback: false,
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
    push: process.env.NODE_ENV !== 'production',
    migrationDir: path.resolve(dirname, '../migrations'),
  }),
  sharp,
  cors: corsOrigins,
  csrf: corsOrigins,
})
