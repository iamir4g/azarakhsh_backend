import 'dotenv/config'

import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { ArticleCategories } from './collections/ArticleCategories'
import { Articles } from './collections/Articles'
import { Brands } from './collections/Brands'
import { Categories } from './collections/Categories'
import { ContactSubmissions } from './collections/ContactSubmissions'
import { InventoryItems } from './collections/InventoryItems'
import { InventoryMovements } from './collections/InventoryMovements'
import { Media } from './collections/Media'
import { NotificationOutbox } from './collections/NotificationOutbox'
import { Prices } from './collections/Prices'
import { Products } from './collections/Products'
import { ProductVariants } from './collections/ProductVariants'
import { Redirects } from './collections/Redirects'
import { Tags } from './collections/Tags'
import { Users } from './collections/Users'
import { WebhookDeliveries } from './collections/WebhookDeliveries'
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
    ProductVariants,
    Prices,
    InventoryItems,
    InventoryMovements,
    Articles,
    ArticleCategories,
    Tags,
    ContactSubmissions,
    NotificationOutbox,
    WebhookDeliveries,
    Redirects,
  ],
  globals: [SiteSettings],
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
