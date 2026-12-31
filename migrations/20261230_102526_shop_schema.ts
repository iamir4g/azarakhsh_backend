import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_products_product_type" AS ENUM('simple', 'variable');
  CREATE TYPE "public"."enum_products_voltage_level" AS ENUM('LV', 'MV', 'HV', 'NA');
  CREATE TYPE "public"."enum_products_unit" AS ENUM('عدد', 'متر', 'حلقه', 'دستگاه', 'کیلوگرم', 'بسته');
  CREATE TYPE "public"."enum__products_v_version_product_type" AS ENUM('simple', 'variable');
  CREATE TYPE "public"."enum__products_v_version_voltage_level" AS ENUM('LV', 'MV', 'HV', 'NA');
  CREATE TYPE "public"."enum__products_v_version_unit" AS ENUM('عدد', 'متر', 'حلقه', 'دستگاه', 'کیلوگرم', 'بسته');
  CREATE TYPE "public"."enum_customers_customer_type" AS ENUM('retail', 'wholesale');
  CREATE TYPE "public"."enum_customers_b2b_status" AS ENUM('none', 'pending', 'approved', 'rejected');
  CREATE TYPE "public"."enum_orders_customer_type" AS ENUM('retail', 'wholesale');
  CREATE TYPE "public"."enum_orders_payment_method" AS ENUM('online', 'bank_transfer', 'cash_on_delivery', 'credit');
  CREATE TYPE "public"."enum_orders_status" AS ENUM('draft', 'pending_payment', 'paid', 'processing', 'ready_to_ship', 'shipped', 'delivered', 'cancelled', 'refunded', 'failed');
  CREATE TYPE "public"."enum_orders_payment_status" AS ENUM('unpaid', 'paid', 'partially_paid', 'refunded');
  CREATE TYPE "public"."enum_payments_gateway" AS ENUM('saman', 'pasargad', 'snapppay', 'torobpay', 'payping', 'manual');
  CREATE TYPE "public"."enum_payments_status" AS ENUM('initiated', 'redirected', 'verified', 'failed', 'cancelled', 'reversed', 'refunded');
  CREATE TYPE "public"."enum_invoices_invoice_type" AS ENUM('normal', 'return', 'corrective');
  CREATE TYPE "public"."enum_invoices_buyer_buyer_type" AS ENUM('natural', 'legal');
  CREATE TYPE "public"."enum_invoices_electronic_invoice_status" AS ENUM('not_sent', 'queued', 'sent', 'accepted', 'rejected', 'cancelled');
  CREATE TYPE "public"."enum_invoices_status" AS ENUM('draft', 'issued', 'cancelled', 'voided');
  CREATE TYPE "public"."enum_shipping_methods_customer_types" AS ENUM('retail', 'wholesale');
  CREATE TYPE "public"."enum_shipping_methods_calc_type" AS ENUM('flat', 'weight_tiers', 'percentage', 'free', 'per_item');
  CREATE TYPE "public"."enum_coupons_customer_types" AS ENUM('retail', 'wholesale');
  CREATE TYPE "public"."enum_coupons_discount_type" AS ENUM('percentage', 'fixed');
  CREATE TYPE "public"."enum_stock_movements_type" AS ENUM('purchase', 'sale', 'return', 'adjustment', 'transfer_in', 'transfer_out', 'damage');
  CREATE TYPE "public"."enum_notifications_channel" AS ENUM('email', 'sms', 'telegram');
  CREATE TYPE "public"."enum_notifications_status" AS ENUM('queued', 'sent', 'failed');
  CREATE TYPE "public"."enum_shop_settings_currency" AS ENUM('IRR', 'AFN', 'USD');
  ALTER TYPE "public"."enum_users_role" ADD VALUE 'warehouse' BEFORE 'support';
  ALTER TYPE "public"."enum_users_role" ADD VALUE 'accountant' BEFORE 'support';
  CREATE TABLE "products_variant_options_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "products_variant_options_values_locales" (
  	"value" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "products_variant_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "products_variant_options_locales" (
  	"name" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "products_variants_option_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"option" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "products_variants" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"sku" varchar,
  	"barcode" varchar,
  	"price" numeric,
  	"wholesale_price" numeric,
  	"compare_at_price" numeric,
  	"cost_price" numeric,
  	"stock" numeric DEFAULT 0,
  	"reserved" numeric DEFAULT 0,
  	"low_stock_threshold" numeric DEFAULT 5,
  	"weight_grams" numeric,
  	"image_id" integer,
  	"is_active" boolean DEFAULT true
  );
  
  CREATE TABLE "products_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tag" varchar
  );
  
  CREATE TABLE "_products_v_version_variant_options_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_products_v_version_variant_options_values_locales" (
  	"value" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_products_v_version_variant_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_products_v_version_variant_options_locales" (
  	"name" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_products_v_version_variants_option_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"option" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_products_v_version_variants" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"sku" varchar,
  	"barcode" varchar,
  	"price" numeric,
  	"wholesale_price" numeric,
  	"compare_at_price" numeric,
  	"cost_price" numeric,
  	"stock" numeric DEFAULT 0,
  	"reserved" numeric DEFAULT 0,
  	"low_stock_threshold" numeric DEFAULT 5,
  	"weight_grams" numeric,
  	"image_id" integer,
  	"is_active" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_products_v_version_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"tag" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "customers_b2b_documents" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"file_id" integer
  );
  
  CREATE TABLE "customers_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "customers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"phone" varchar NOT NULL,
  	"first_name" varchar,
  	"last_name" varchar,
  	"customer_type" "enum_customers_customer_type" DEFAULT 'retail' NOT NULL,
  	"company_name" varchar,
  	"national_id" varchar,
  	"economic_code" varchar,
  	"registration_number" varchar,
  	"b2b_status" "enum_customers_b2b_status" DEFAULT 'none',
  	"credit_limit" numeric,
  	"is_active" boolean DEFAULT true,
  	"email_verified" boolean DEFAULT false,
  	"phone_verified" boolean DEFAULT false,
  	"last_login_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "customer_addresses" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"customer_id" integer NOT NULL,
  	"title" varchar NOT NULL,
  	"province" varchar NOT NULL,
  	"city" varchar NOT NULL,
  	"district" varchar,
  	"address" varchar NOT NULL,
  	"postal_code" varchar,
  	"receiver_name" varchar,
  	"receiver_phone" varchar,
  	"is_default" boolean DEFAULT false,
  	"is_billing" boolean DEFAULT false,
  	"is_shipping" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "carts_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"product_id" integer,
  	"variant_id" varchar,
  	"variant_sku" varchar,
  	"title_snapshot" varchar,
  	"variant_label_snapshot" varchar,
  	"unit_price" numeric,
  	"quantity" numeric DEFAULT 1 NOT NULL,
  	"line_total" numeric,
  	"weight_grams" numeric
  );
  
  CREATE TABLE "carts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"customer_id" integer NOT NULL,
  	"coupon_code" varchar,
  	"shipping_method_id" integer,
  	"shipping_cost" numeric,
  	"subtotal" numeric,
  	"discount_total" numeric,
  	"tax_total" numeric,
  	"grand_total" numeric,
  	"expires_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "orders_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"product_id" integer,
  	"variant_id" varchar,
  	"sku" varchar,
  	"title" varchar,
  	"variant_label" varchar,
  	"unit" varchar,
  	"unit_price" numeric NOT NULL,
  	"quantity" numeric NOT NULL,
  	"line_total" numeric,
  	"discount_share" numeric,
  	"tax_share" numeric,
  	"weight_grams" numeric
  );
  
  CREATE TABLE "orders_events" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"status" varchar NOT NULL,
  	"at" timestamp(3) with time zone,
  	"by_user_id" integer,
  	"note" varchar
  );
  
  CREATE TABLE "orders" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order_number" varchar NOT NULL,
  	"customer_id" integer NOT NULL,
  	"customer_type" "enum_orders_customer_type" DEFAULT 'retail' NOT NULL,
  	"amounts_subtotal" numeric,
  	"amounts_discount_total" numeric,
  	"amounts_shipping_cost" numeric,
  	"amounts_tax_rate" numeric DEFAULT 10,
  	"amounts_tax_total" numeric,
  	"amounts_grand_total" numeric,
  	"amounts_paid_total" numeric,
  	"amounts_refunded_total" numeric,
  	"shipping_address_title" varchar,
  	"shipping_address_province" varchar,
  	"shipping_address_city" varchar,
  	"shipping_address_district" varchar,
  	"shipping_address_address" varchar,
  	"shipping_address_postal_code" varchar,
  	"shipping_address_receiver_name" varchar,
  	"shipping_address_receiver_phone" varchar,
  	"billing_address_title" varchar,
  	"billing_address_province" varchar,
  	"billing_address_city" varchar,
  	"billing_address_address" varchar,
  	"billing_address_postal_code" varchar,
  	"shipping_method_method_id" varchar,
  	"shipping_method_code" varchar,
  	"shipping_method_name" varchar,
  	"shipping_method_cost" numeric,
  	"coupon_id" integer,
  	"coupon_code_snapshot" varchar,
  	"payment_method" "enum_orders_payment_method" DEFAULT 'online',
  	"status" "enum_orders_status" DEFAULT 'draft' NOT NULL,
  	"payment_status" "enum_orders_payment_status" DEFAULT 'unpaid' NOT NULL,
  	"invoice_requested" boolean DEFAULT false,
  	"invoice_id" integer,
  	"customer_note" varchar,
  	"admin_note" varchar,
  	"tracking_code" varchar,
  	"shipped_at" timestamp(3) with time zone,
  	"delivered_at" timestamp(3) with time zone,
  	"cancelled_at" timestamp(3) with time zone,
  	"cancel_reason" varchar,
  	"stock_reserved" boolean DEFAULT false,
  	"stock_deducted" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payments" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order_id" integer,
  	"customer_id" integer,
  	"gateway" "enum_payments_gateway" NOT NULL,
  	"amount" numeric NOT NULL,
  	"currency" varchar DEFAULT 'IRR',
  	"authority" varchar,
  	"ref_id" varchar,
  	"rrn" varchar,
  	"trace_no" varchar,
  	"card_pan" varchar,
  	"status" "enum_payments_status" DEFAULT 'initiated' NOT NULL,
  	"request_payload" jsonb,
  	"verify_payload" jsonb,
  	"callback_payload" jsonb,
  	"error_code" varchar,
  	"error_message" varchar,
  	"verified_at" timestamp(3) with time zone,
  	"reversed_at" timestamp(3) with time zone,
  	"idempotency_key" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "invoices_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"row_no" numeric,
  	"product_code" varchar,
  	"description" varchar,
  	"unit" varchar,
  	"quantity" numeric,
  	"unit_price" numeric,
  	"discount" numeric,
  	"tax_rate" numeric,
  	"tax_amount" numeric,
  	"line_total" numeric
  );
  
  CREATE TABLE "invoices" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"invoice_number" varchar NOT NULL,
  	"invoice_type" "enum_invoices_invoice_type" DEFAULT 'normal' NOT NULL,
  	"order_id" integer,
  	"customer_id" integer,
  	"issue_date" timestamp(3) with time zone,
  	"issue_time" varchar,
  	"seller_legal_name" varchar,
  	"seller_national_id" varchar,
  	"seller_economic_code" varchar,
  	"seller_registration_number" varchar,
  	"seller_address" varchar,
  	"seller_postal_code" varchar,
  	"seller_phone" varchar,
  	"buyer_buyer_type" "enum_invoices_buyer_buyer_type" DEFAULT 'natural',
  	"buyer_name" varchar,
  	"buyer_national_id" varchar,
  	"buyer_economic_code" varchar,
  	"buyer_registration_number" varchar,
  	"buyer_address" varchar,
  	"buyer_postal_code" varchar,
  	"buyer_phone" varchar,
  	"buyer_email" varchar,
  	"totals_subtotal" numeric,
  	"totals_discount" numeric,
  	"totals_taxable_amount" numeric,
  	"totals_tax_total" numeric,
  	"totals_grand_total" numeric,
  	"totals_paid_amount" numeric,
  	"tax_rate" numeric DEFAULT 10,
  	"payment_info_method" varchar,
  	"payment_info_paid_at" timestamp(3) with time zone,
  	"payment_info_ref_id" varchar,
  	"payment_info_trace_no" varchar,
  	"electronic_invoice_status" "enum_invoices_electronic_invoice_status" DEFAULT 'not_sent',
  	"electronic_invoice_uid" varchar,
  	"electronic_invoice_tax_id" varchar,
  	"electronic_invoice_sent_at" timestamp(3) with time zone,
  	"electronic_invoice_response_payload" jsonb,
  	"electronic_invoice_error_message" varchar,
  	"pdf_id" integer,
  	"status" "enum_invoices_status" DEFAULT 'draft' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "shipping_zones_provinces" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL
  );
  
  CREATE TABLE "shipping_zones_cities" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL
  );
  
  CREATE TABLE "shipping_zones" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"is_active" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "shipping_methods_customer_types" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_shipping_methods_customer_types",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "shipping_methods_weight_tiers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"from_grams" numeric NOT NULL,
  	"to_grams" numeric NOT NULL,
  	"cost" numeric NOT NULL
  );
  
  CREATE TABLE "shipping_methods" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"code" varchar NOT NULL,
  	"zone_id" integer NOT NULL,
  	"is_active" boolean DEFAULT true,
  	"order" numeric DEFAULT 0,
  	"min_order_amount" numeric,
  	"max_order_amount" numeric,
  	"min_weight_grams" numeric,
  	"max_weight_grams" numeric,
  	"requires_postal_code" boolean DEFAULT false,
  	"calc_type" "enum_shipping_methods_calc_type" DEFAULT 'flat' NOT NULL,
  	"flat_cost" numeric,
  	"percentage" numeric,
  	"min_cost" numeric,
  	"max_cost" numeric,
  	"free_over_amount" numeric,
  	"extra_per_kg_grams" numeric,
  	"estimated_days_min" numeric,
  	"estimated_days_max" numeric,
  	"cod_allowed" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "shipping_methods_locales" (
  	"name" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "shipping_methods_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"categories_id" integer
  );
  
  CREATE TABLE "coupons_customer_types" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_coupons_customer_types",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "coupons" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"code" varchar NOT NULL,
  	"description" varchar,
  	"discount_type" "enum_coupons_discount_type" DEFAULT 'percentage' NOT NULL,
  	"discount_value" numeric NOT NULL,
  	"max_discount_amount" numeric,
  	"min_order_amount" numeric,
  	"starts_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone,
  	"usage_limit" numeric,
  	"usage_limit_per_customer" numeric,
  	"used_count" numeric DEFAULT 0,
  	"first_order_only" boolean DEFAULT false,
  	"is_active" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "coupons_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"products_id" integer,
  	"categories_id" integer
  );
  
  CREATE TABLE "stock_movements" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"product_id" integer NOT NULL,
  	"variant_id" varchar,
  	"sku" varchar,
  	"type" "enum_stock_movements_type" NOT NULL,
  	"quantity" numeric NOT NULL,
  	"balance_after" numeric,
  	"reference" varchar,
  	"note" varchar,
  	"created_by_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "search_synonyms_synonyms" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL
  );
  
  CREATE TABLE "search_synonyms" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"term" varchar NOT NULL,
  	"is_active" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "notifications" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"channel" "enum_notifications_channel" DEFAULT 'email' NOT NULL,
  	"to" varchar NOT NULL,
  	"subject" varchar,
  	"body" varchar,
  	"template" varchar,
  	"order_id" integer,
  	"customer_id" integer,
  	"provider_ref" varchar,
  	"status" "enum_notifications_status" DEFAULT 'queued' NOT NULL,
  	"error" varchar,
  	"sent_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "audit_log" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"action" varchar NOT NULL,
  	"collection_slug" varchar,
  	"doc_id" varchar,
  	"user_id" integer,
  	"diff" jsonb,
  	"note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "shop_settings_payment_gateways" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"gateway" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"is_active" boolean DEFAULT false,
  	"order" numeric DEFAULT 0
  );
  
  CREATE TABLE "shop_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"company_legal_name" varchar,
  	"company_brand_name" varchar,
  	"company_national_id" varchar,
  	"company_economic_code" varchar,
  	"company_registration_number" varchar,
  	"company_address" varchar,
  	"company_postal_code" varchar,
  	"company_phone" varchar,
  	"company_email" varchar,
  	"company_logo_id" integer,
  	"company_signature_id" integer,
  	"currency" "enum_shop_settings_currency" DEFAULT 'IRR',
  	"display_unit" varchar DEFAULT 'toman',
  	"tax_rate" numeric DEFAULT 10,
  	"tax_included" boolean DEFAULT false,
  	"order_number_prefix" varchar DEFAULT 'AZ',
  	"order_number_counter" numeric DEFAULT 0,
  	"order_number_year" numeric,
  	"invoice_number_prefix" varchar,
  	"invoice_number_counter" numeric DEFAULT 0,
  	"min_order_amount" numeric,
  	"stock_reservation_minutes" numeric DEFAULT 30,
  	"b2b_auto_approve" boolean DEFAULT false,
  	"b2b_min_order_amount" numeric,
  	"b2b_require_documents" boolean DEFAULT true,
  	"notifications_order_paid_template" varchar,
  	"notifications_order_shipped_template" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "product_variants_options" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "product_variants" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "product_variants_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "prices" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "inventory_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "inventory_movements" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "product_variants_options" CASCADE;
  DROP TABLE "product_variants" CASCADE;
  DROP TABLE "product_variants_locales" CASCADE;
  DROP TABLE "prices" CASCADE;
  DROP TABLE "inventory_items" CASCADE;
  DROP TABLE "inventory_movements" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_product_variants_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_prices_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_inventory_items_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_inventory_movements_fk";
  
  DROP INDEX "payload_locked_documents_rels_product_variants_id_idx";
  DROP INDEX "payload_locked_documents_rels_prices_id_idx";
  DROP INDEX "payload_locked_documents_rels_inventory_items_id_idx";
  DROP INDEX "payload_locked_documents_rels_inventory_movements_id_idx";
  ALTER TABLE "products_specs" ADD COLUMN "unit" varchar;
  ALTER TABLE "products_specs_locales" ADD COLUMN "group" varchar;
  ALTER TABLE "products" ADD COLUMN "sku" varchar;
  ALTER TABLE "products" ADD COLUMN "product_type" "enum_products_product_type" DEFAULT 'simple';
  ALTER TABLE "products" ADD COLUMN "voltage_level" "enum_products_voltage_level";
  ALTER TABLE "products" ADD COLUMN "unit" "enum_products_unit";
  ALTER TABLE "products" ADD COLUMN "weight_grams" numeric;
  ALTER TABLE "products" ADD COLUMN "dimensions_length" numeric;
  ALTER TABLE "products" ADD COLUMN "dimensions_width" numeric;
  ALTER TABLE "products" ADD COLUMN "dimensions_height" numeric;
  ALTER TABLE "products" ADD COLUMN "warranty_months" numeric;
  ALTER TABLE "products" ADD COLUMN "country_of_origin" varchar;
  ALTER TABLE "products" ADD COLUMN "hs_code" varchar;
  ALTER TABLE "products" ADD COLUMN "has_variants" boolean DEFAULT false;
  ALTER TABLE "products" ADD COLUMN "is_featured" boolean DEFAULT false;
  ALTER TABLE "_products_v_version_specs" ADD COLUMN "unit" varchar;
  ALTER TABLE "_products_v_version_specs_locales" ADD COLUMN "group" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_sku" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_product_type" "enum__products_v_version_product_type" DEFAULT 'simple';
  ALTER TABLE "_products_v" ADD COLUMN "version_voltage_level" "enum__products_v_version_voltage_level";
  ALTER TABLE "_products_v" ADD COLUMN "version_unit" "enum__products_v_version_unit";
  ALTER TABLE "_products_v" ADD COLUMN "version_weight_grams" numeric;
  ALTER TABLE "_products_v" ADD COLUMN "version_dimensions_length" numeric;
  ALTER TABLE "_products_v" ADD COLUMN "version_dimensions_width" numeric;
  ALTER TABLE "_products_v" ADD COLUMN "version_dimensions_height" numeric;
  ALTER TABLE "_products_v" ADD COLUMN "version_warranty_months" numeric;
  ALTER TABLE "_products_v" ADD COLUMN "version_country_of_origin" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_hs_code" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_has_variants" boolean DEFAULT false;
  ALTER TABLE "_products_v" ADD COLUMN "version_is_featured" boolean DEFAULT false;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "customers_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "customer_addresses_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "carts_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "orders_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "payments_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "invoices_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "shipping_zones_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "shipping_methods_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "coupons_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "stock_movements_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "search_synonyms_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "notifications_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "audit_log_id" integer;
  ALTER TABLE "payload_preferences_rels" ADD COLUMN "customers_id" integer;
  ALTER TABLE "products_variant_options_values" ADD CONSTRAINT "products_variant_options_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products_variant_options"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_variant_options_values_locales" ADD CONSTRAINT "products_variant_options_values_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products_variant_options_values"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_variant_options" ADD CONSTRAINT "products_variant_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_variant_options_locales" ADD CONSTRAINT "products_variant_options_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products_variant_options"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_variants_option_values" ADD CONSTRAINT "products_variants_option_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products_variants"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_variants" ADD CONSTRAINT "products_variants_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products_variants" ADD CONSTRAINT "products_variants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_tags" ADD CONSTRAINT "products_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_variant_options_values" ADD CONSTRAINT "_products_v_version_variant_options_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v_version_variant_options"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_variant_options_values_locales" ADD CONSTRAINT "_products_v_version_variant_options_values_locales_parent_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v_version_variant_options_values"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_variant_options" ADD CONSTRAINT "_products_v_version_variant_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_variant_options_locales" ADD CONSTRAINT "_products_v_version_variant_options_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v_version_variant_options"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_variants_option_values" ADD CONSTRAINT "_products_v_version_variants_option_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v_version_variants"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_variants" ADD CONSTRAINT "_products_v_version_variants_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v_version_variants" ADD CONSTRAINT "_products_v_version_variants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_tags" ADD CONSTRAINT "_products_v_version_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "customers_b2b_documents" ADD CONSTRAINT "customers_b2b_documents_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "customers_b2b_documents" ADD CONSTRAINT "customers_b2b_documents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "customers_sessions" ADD CONSTRAINT "customers_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "customer_addresses" ADD CONSTRAINT "customer_addresses_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "carts_items" ADD CONSTRAINT "carts_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "carts_items" ADD CONSTRAINT "carts_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."carts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "carts" ADD CONSTRAINT "carts_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "carts" ADD CONSTRAINT "carts_shipping_method_id_shipping_methods_id_fk" FOREIGN KEY ("shipping_method_id") REFERENCES "public"."shipping_methods"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders_items" ADD CONSTRAINT "orders_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders_items" ADD CONSTRAINT "orders_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "orders_events" ADD CONSTRAINT "orders_events_by_user_id_users_id_fk" FOREIGN KEY ("by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders_events" ADD CONSTRAINT "orders_events_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "orders" ADD CONSTRAINT "orders_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders" ADD CONSTRAINT "orders_coupon_id_coupons_id_fk" FOREIGN KEY ("coupon_id") REFERENCES "public"."coupons"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders" ADD CONSTRAINT "orders_invoice_id_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoices"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payments" ADD CONSTRAINT "payments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payments" ADD CONSTRAINT "payments_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "invoices_items" ADD CONSTRAINT "invoices_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."invoices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "invoices" ADD CONSTRAINT "invoices_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "invoices" ADD CONSTRAINT "invoices_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "invoices" ADD CONSTRAINT "invoices_pdf_id_media_id_fk" FOREIGN KEY ("pdf_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "shipping_zones_provinces" ADD CONSTRAINT "shipping_zones_provinces_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shipping_zones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shipping_zones_cities" ADD CONSTRAINT "shipping_zones_cities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shipping_zones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shipping_methods_customer_types" ADD CONSTRAINT "shipping_methods_customer_types_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."shipping_methods"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shipping_methods_weight_tiers" ADD CONSTRAINT "shipping_methods_weight_tiers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shipping_methods"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shipping_methods" ADD CONSTRAINT "shipping_methods_zone_id_shipping_zones_id_fk" FOREIGN KEY ("zone_id") REFERENCES "public"."shipping_zones"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "shipping_methods_locales" ADD CONSTRAINT "shipping_methods_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shipping_methods"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shipping_methods_rels" ADD CONSTRAINT "shipping_methods_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."shipping_methods"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shipping_methods_rels" ADD CONSTRAINT "shipping_methods_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "coupons_customer_types" ADD CONSTRAINT "coupons_customer_types_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."coupons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "coupons_rels" ADD CONSTRAINT "coupons_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."coupons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "coupons_rels" ADD CONSTRAINT "coupons_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "coupons_rels" ADD CONSTRAINT "coupons_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "search_synonyms_synonyms" ADD CONSTRAINT "search_synonyms_synonyms_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."search_synonyms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notifications" ADD CONSTRAINT "notifications_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "notifications" ADD CONSTRAINT "notifications_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "shop_settings_payment_gateways" ADD CONSTRAINT "shop_settings_payment_gateways_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shop_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shop_settings" ADD CONSTRAINT "shop_settings_company_logo_id_media_id_fk" FOREIGN KEY ("company_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "shop_settings" ADD CONSTRAINT "shop_settings_company_signature_id_media_id_fk" FOREIGN KEY ("company_signature_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "products_variant_options_values_order_idx" ON "products_variant_options_values" USING btree ("_order");
  CREATE INDEX "products_variant_options_values_parent_id_idx" ON "products_variant_options_values" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "products_variant_options_values_locales_locale_parent_id_uni" ON "products_variant_options_values_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "products_variant_options_values_locales_parent_id_idx" ON "products_variant_options_values_locales" USING btree ("_parent_id");
  CREATE INDEX "products_variant_options_order_idx" ON "products_variant_options" USING btree ("_order");
  CREATE INDEX "products_variant_options_parent_id_idx" ON "products_variant_options" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "products_variant_options_locales_locale_parent_id_unique" ON "products_variant_options_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "products_variant_options_locales_parent_id_idx" ON "products_variant_options_locales" USING btree ("_parent_id");
  CREATE INDEX "products_variants_option_values_order_idx" ON "products_variants_option_values" USING btree ("_order");
  CREATE INDEX "products_variants_option_values_parent_id_idx" ON "products_variants_option_values" USING btree ("_parent_id");
  CREATE INDEX "products_variants_order_idx" ON "products_variants" USING btree ("_order");
  CREATE INDEX "products_variants_parent_id_idx" ON "products_variants" USING btree ("_parent_id");
  CREATE INDEX "products_variants_sku_idx" ON "products_variants" USING btree ("sku");
  CREATE INDEX "products_variants_image_idx" ON "products_variants" USING btree ("image_id");
  CREATE INDEX "products_tags_order_idx" ON "products_tags" USING btree ("_order");
  CREATE INDEX "products_tags_parent_id_idx" ON "products_tags" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_variant_options_values_order_idx" ON "_products_v_version_variant_options_values" USING btree ("_order");
  CREATE INDEX "_products_v_version_variant_options_values_parent_id_idx" ON "_products_v_version_variant_options_values" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_products_v_version_variant_options_values_locales_locale_pa" ON "_products_v_version_variant_options_values_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_products_v_version_variant_options_values_locales_paren_idx" ON "_products_v_version_variant_options_values_locales" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_variant_options_order_idx" ON "_products_v_version_variant_options" USING btree ("_order");
  CREATE INDEX "_products_v_version_variant_options_parent_id_idx" ON "_products_v_version_variant_options" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_products_v_version_variant_options_locales_locale_parent_id" ON "_products_v_version_variant_options_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_products_v_version_variant_options_locales_parent_id_idx" ON "_products_v_version_variant_options_locales" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_variants_option_values_order_idx" ON "_products_v_version_variants_option_values" USING btree ("_order");
  CREATE INDEX "_products_v_version_variants_option_values_parent_id_idx" ON "_products_v_version_variants_option_values" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_variants_order_idx" ON "_products_v_version_variants" USING btree ("_order");
  CREATE INDEX "_products_v_version_variants_parent_id_idx" ON "_products_v_version_variants" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_variants_sku_idx" ON "_products_v_version_variants" USING btree ("sku");
  CREATE INDEX "_products_v_version_variants_image_idx" ON "_products_v_version_variants" USING btree ("image_id");
  CREATE INDEX "_products_v_version_tags_order_idx" ON "_products_v_version_tags" USING btree ("_order");
  CREATE INDEX "_products_v_version_tags_parent_id_idx" ON "_products_v_version_tags" USING btree ("_parent_id");
  CREATE INDEX "customers_b2b_documents_order_idx" ON "customers_b2b_documents" USING btree ("_order");
  CREATE INDEX "customers_b2b_documents_parent_id_idx" ON "customers_b2b_documents" USING btree ("_parent_id");
  CREATE INDEX "customers_b2b_documents_file_idx" ON "customers_b2b_documents" USING btree ("file_id");
  CREATE INDEX "customers_sessions_order_idx" ON "customers_sessions" USING btree ("_order");
  CREATE INDEX "customers_sessions_parent_id_idx" ON "customers_sessions" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "customers_phone_idx" ON "customers" USING btree ("phone");
  CREATE INDEX "customers_updated_at_idx" ON "customers" USING btree ("updated_at");
  CREATE INDEX "customers_created_at_idx" ON "customers" USING btree ("created_at");
  CREATE UNIQUE INDEX "customers_email_idx" ON "customers" USING btree ("email");
  CREATE INDEX "customer_addresses_customer_idx" ON "customer_addresses" USING btree ("customer_id");
  CREATE INDEX "customer_addresses_updated_at_idx" ON "customer_addresses" USING btree ("updated_at");
  CREATE INDEX "customer_addresses_created_at_idx" ON "customer_addresses" USING btree ("created_at");
  CREATE INDEX "carts_items_order_idx" ON "carts_items" USING btree ("_order");
  CREATE INDEX "carts_items_parent_id_idx" ON "carts_items" USING btree ("_parent_id");
  CREATE INDEX "carts_items_product_idx" ON "carts_items" USING btree ("product_id");
  CREATE UNIQUE INDEX "carts_customer_idx" ON "carts" USING btree ("customer_id");
  CREATE INDEX "carts_shipping_method_idx" ON "carts" USING btree ("shipping_method_id");
  CREATE INDEX "carts_updated_at_idx" ON "carts" USING btree ("updated_at");
  CREATE INDEX "carts_created_at_idx" ON "carts" USING btree ("created_at");
  CREATE INDEX "orders_items_order_idx" ON "orders_items" USING btree ("_order");
  CREATE INDEX "orders_items_parent_id_idx" ON "orders_items" USING btree ("_parent_id");
  CREATE INDEX "orders_items_product_idx" ON "orders_items" USING btree ("product_id");
  CREATE INDEX "orders_events_order_idx" ON "orders_events" USING btree ("_order");
  CREATE INDEX "orders_events_parent_id_idx" ON "orders_events" USING btree ("_parent_id");
  CREATE INDEX "orders_events_by_user_idx" ON "orders_events" USING btree ("by_user_id");
  CREATE UNIQUE INDEX "orders_order_number_idx" ON "orders" USING btree ("order_number");
  CREATE INDEX "orders_customer_idx" ON "orders" USING btree ("customer_id");
  CREATE INDEX "orders_coupon_idx" ON "orders" USING btree ("coupon_id");
  CREATE INDEX "orders_status_idx" ON "orders" USING btree ("status");
  CREATE INDEX "orders_invoice_idx" ON "orders" USING btree ("invoice_id");
  CREATE INDEX "orders_updated_at_idx" ON "orders" USING btree ("updated_at");
  CREATE INDEX "orders_created_at_idx" ON "orders" USING btree ("created_at");
  CREATE INDEX "payments_order_idx" ON "payments" USING btree ("order_id");
  CREATE INDEX "payments_customer_idx" ON "payments" USING btree ("customer_id");
  CREATE INDEX "payments_authority_idx" ON "payments" USING btree ("authority");
  CREATE UNIQUE INDEX "payments_idempotency_key_idx" ON "payments" USING btree ("idempotency_key");
  CREATE INDEX "payments_updated_at_idx" ON "payments" USING btree ("updated_at");
  CREATE INDEX "payments_created_at_idx" ON "payments" USING btree ("created_at");
  CREATE INDEX "invoices_items_order_idx" ON "invoices_items" USING btree ("_order");
  CREATE INDEX "invoices_items_parent_id_idx" ON "invoices_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "invoices_invoice_number_idx" ON "invoices" USING btree ("invoice_number");
  CREATE INDEX "invoices_order_idx" ON "invoices" USING btree ("order_id");
  CREATE INDEX "invoices_customer_idx" ON "invoices" USING btree ("customer_id");
  CREATE INDEX "invoices_pdf_idx" ON "invoices" USING btree ("pdf_id");
  CREATE INDEX "invoices_updated_at_idx" ON "invoices" USING btree ("updated_at");
  CREATE INDEX "invoices_created_at_idx" ON "invoices" USING btree ("created_at");
  CREATE INDEX "shipping_zones_provinces_order_idx" ON "shipping_zones_provinces" USING btree ("_order");
  CREATE INDEX "shipping_zones_provinces_parent_id_idx" ON "shipping_zones_provinces" USING btree ("_parent_id");
  CREATE INDEX "shipping_zones_cities_order_idx" ON "shipping_zones_cities" USING btree ("_order");
  CREATE INDEX "shipping_zones_cities_parent_id_idx" ON "shipping_zones_cities" USING btree ("_parent_id");
  CREATE INDEX "shipping_zones_updated_at_idx" ON "shipping_zones" USING btree ("updated_at");
  CREATE INDEX "shipping_zones_created_at_idx" ON "shipping_zones" USING btree ("created_at");
  CREATE INDEX "shipping_methods_customer_types_order_idx" ON "shipping_methods_customer_types" USING btree ("order");
  CREATE INDEX "shipping_methods_customer_types_parent_idx" ON "shipping_methods_customer_types" USING btree ("parent_id");
  CREATE INDEX "shipping_methods_weight_tiers_order_idx" ON "shipping_methods_weight_tiers" USING btree ("_order");
  CREATE INDEX "shipping_methods_weight_tiers_parent_id_idx" ON "shipping_methods_weight_tiers" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shipping_methods_code_idx" ON "shipping_methods" USING btree ("code");
  CREATE INDEX "shipping_methods_zone_idx" ON "shipping_methods" USING btree ("zone_id");
  CREATE INDEX "shipping_methods_updated_at_idx" ON "shipping_methods" USING btree ("updated_at");
  CREATE INDEX "shipping_methods_created_at_idx" ON "shipping_methods" USING btree ("created_at");
  CREATE UNIQUE INDEX "shipping_methods_locales_locale_parent_id_unique" ON "shipping_methods_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shipping_methods_locales_parent_id_idx" ON "shipping_methods_locales" USING btree ("_parent_id");
  CREATE INDEX "shipping_methods_rels_order_idx" ON "shipping_methods_rels" USING btree ("order");
  CREATE INDEX "shipping_methods_rels_parent_idx" ON "shipping_methods_rels" USING btree ("parent_id");
  CREATE INDEX "shipping_methods_rels_path_idx" ON "shipping_methods_rels" USING btree ("path");
  CREATE INDEX "shipping_methods_rels_categories_id_idx" ON "shipping_methods_rels" USING btree ("categories_id");
  CREATE INDEX "coupons_customer_types_order_idx" ON "coupons_customer_types" USING btree ("order");
  CREATE INDEX "coupons_customer_types_parent_idx" ON "coupons_customer_types" USING btree ("parent_id");
  CREATE UNIQUE INDEX "coupons_code_idx" ON "coupons" USING btree ("code");
  CREATE INDEX "coupons_updated_at_idx" ON "coupons" USING btree ("updated_at");
  CREATE INDEX "coupons_created_at_idx" ON "coupons" USING btree ("created_at");
  CREATE INDEX "coupons_rels_order_idx" ON "coupons_rels" USING btree ("order");
  CREATE INDEX "coupons_rels_parent_idx" ON "coupons_rels" USING btree ("parent_id");
  CREATE INDEX "coupons_rels_path_idx" ON "coupons_rels" USING btree ("path");
  CREATE INDEX "coupons_rels_products_id_idx" ON "coupons_rels" USING btree ("products_id");
  CREATE INDEX "coupons_rels_categories_id_idx" ON "coupons_rels" USING btree ("categories_id");
  CREATE INDEX "stock_movements_product_idx" ON "stock_movements" USING btree ("product_id");
  CREATE INDEX "stock_movements_variant_id_idx" ON "stock_movements" USING btree ("variant_id");
  CREATE INDEX "stock_movements_created_by_idx" ON "stock_movements" USING btree ("created_by_id");
  CREATE INDEX "stock_movements_updated_at_idx" ON "stock_movements" USING btree ("updated_at");
  CREATE INDEX "stock_movements_created_at_idx" ON "stock_movements" USING btree ("created_at");
  CREATE INDEX "search_synonyms_synonyms_order_idx" ON "search_synonyms_synonyms" USING btree ("_order");
  CREATE INDEX "search_synonyms_synonyms_parent_id_idx" ON "search_synonyms_synonyms" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "search_synonyms_term_idx" ON "search_synonyms" USING btree ("term");
  CREATE INDEX "search_synonyms_updated_at_idx" ON "search_synonyms" USING btree ("updated_at");
  CREATE INDEX "search_synonyms_created_at_idx" ON "search_synonyms" USING btree ("created_at");
  CREATE INDEX "notifications_order_idx" ON "notifications" USING btree ("order_id");
  CREATE INDEX "notifications_customer_idx" ON "notifications" USING btree ("customer_id");
  CREATE INDEX "notifications_updated_at_idx" ON "notifications" USING btree ("updated_at");
  CREATE INDEX "notifications_created_at_idx" ON "notifications" USING btree ("created_at");
  CREATE INDEX "audit_log_collection_slug_idx" ON "audit_log" USING btree ("collection_slug");
  CREATE INDEX "audit_log_doc_id_idx" ON "audit_log" USING btree ("doc_id");
  CREATE INDEX "audit_log_user_idx" ON "audit_log" USING btree ("user_id");
  CREATE INDEX "audit_log_updated_at_idx" ON "audit_log" USING btree ("updated_at");
  CREATE INDEX "audit_log_created_at_idx" ON "audit_log" USING btree ("created_at");
  CREATE INDEX "shop_settings_payment_gateways_order_idx" ON "shop_settings_payment_gateways" USING btree ("_order");
  CREATE INDEX "shop_settings_payment_gateways_parent_id_idx" ON "shop_settings_payment_gateways" USING btree ("_parent_id");
  CREATE INDEX "shop_settings_company_company_logo_idx" ON "shop_settings" USING btree ("company_logo_id");
  CREATE INDEX "shop_settings_company_company_signature_idx" ON "shop_settings" USING btree ("company_signature_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_customers_fk" FOREIGN KEY ("customers_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_customer_addresses_fk" FOREIGN KEY ("customer_addresses_id") REFERENCES "public"."customer_addresses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_carts_fk" FOREIGN KEY ("carts_id") REFERENCES "public"."carts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_orders_fk" FOREIGN KEY ("orders_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_payments_fk" FOREIGN KEY ("payments_id") REFERENCES "public"."payments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_invoices_fk" FOREIGN KEY ("invoices_id") REFERENCES "public"."invoices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_shipping_zones_fk" FOREIGN KEY ("shipping_zones_id") REFERENCES "public"."shipping_zones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_shipping_methods_fk" FOREIGN KEY ("shipping_methods_id") REFERENCES "public"."shipping_methods"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_coupons_fk" FOREIGN KEY ("coupons_id") REFERENCES "public"."coupons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_stock_movements_fk" FOREIGN KEY ("stock_movements_id") REFERENCES "public"."stock_movements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_search_synonyms_fk" FOREIGN KEY ("search_synonyms_id") REFERENCES "public"."search_synonyms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_notifications_fk" FOREIGN KEY ("notifications_id") REFERENCES "public"."notifications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_audit_log_fk" FOREIGN KEY ("audit_log_id") REFERENCES "public"."audit_log"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_customers_fk" FOREIGN KEY ("customers_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "products_sku_idx" ON "products" USING btree ("sku");
  CREATE INDEX "products_voltage_level_idx" ON "products" USING btree ("voltage_level");
  CREATE INDEX "_products_v_version_version_sku_idx" ON "_products_v" USING btree ("version_sku");
  CREATE INDEX "_products_v_version_version_voltage_level_idx" ON "_products_v" USING btree ("version_voltage_level");
  CREATE INDEX "payload_locked_documents_rels_customers_id_idx" ON "payload_locked_documents_rels" USING btree ("customers_id");
  CREATE INDEX "payload_locked_documents_rels_customer_addresses_id_idx" ON "payload_locked_documents_rels" USING btree ("customer_addresses_id");
  CREATE INDEX "payload_locked_documents_rels_carts_id_idx" ON "payload_locked_documents_rels" USING btree ("carts_id");
  CREATE INDEX "payload_locked_documents_rels_orders_id_idx" ON "payload_locked_documents_rels" USING btree ("orders_id");
  CREATE INDEX "payload_locked_documents_rels_payments_id_idx" ON "payload_locked_documents_rels" USING btree ("payments_id");
  CREATE INDEX "payload_locked_documents_rels_invoices_id_idx" ON "payload_locked_documents_rels" USING btree ("invoices_id");
  CREATE INDEX "payload_locked_documents_rels_shipping_zones_id_idx" ON "payload_locked_documents_rels" USING btree ("shipping_zones_id");
  CREATE INDEX "payload_locked_documents_rels_shipping_methods_id_idx" ON "payload_locked_documents_rels" USING btree ("shipping_methods_id");
  CREATE INDEX "payload_locked_documents_rels_coupons_id_idx" ON "payload_locked_documents_rels" USING btree ("coupons_id");
  CREATE INDEX "payload_locked_documents_rels_stock_movements_id_idx" ON "payload_locked_documents_rels" USING btree ("stock_movements_id");
  CREATE INDEX "payload_locked_documents_rels_search_synonyms_id_idx" ON "payload_locked_documents_rels" USING btree ("search_synonyms_id");
  CREATE INDEX "payload_locked_documents_rels_notifications_id_idx" ON "payload_locked_documents_rels" USING btree ("notifications_id");
  CREATE INDEX "payload_locked_documents_rels_audit_log_id_idx" ON "payload_locked_documents_rels" USING btree ("audit_log_id");
  CREATE INDEX "payload_preferences_rels_customers_id_idx" ON "payload_preferences_rels" USING btree ("customers_id");
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "product_variants_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "prices_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "inventory_items_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "inventory_movements_id";
  DROP TYPE "public"."enum_product_variants_status";
  DROP TYPE "public"."enum_prices_currency";
  DROP TYPE "public"."enum_prices_channel";
  DROP TYPE "public"."enum_inventory_movements_reason";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_product_variants_status" AS ENUM('active', 'archived');
  CREATE TYPE "public"."enum_prices_currency" AS ENUM('IRR', 'AFN', 'USD');
  CREATE TYPE "public"."enum_prices_channel" AS ENUM('site', 'shop');
  CREATE TYPE "public"."enum_inventory_movements_reason" AS ENUM('sale', 'return', 'adjustment', 'import');
  CREATE TABLE "product_variants_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"value" varchar NOT NULL
  );
  
  CREATE TABLE "product_variants" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"product_id" integer NOT NULL,
  	"sku" varchar NOT NULL,
  	"barcode" varchar,
  	"weight" numeric,
  	"dimensions_length" numeric,
  	"dimensions_width" numeric,
  	"dimensions_height" numeric,
  	"status" "enum_product_variants_status" DEFAULT 'active' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "product_variants_locales" (
  	"title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "prices" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant_id" integer NOT NULL,
  	"currency" "enum_prices_currency" DEFAULT 'IRR' NOT NULL,
  	"channel" "enum_prices_channel" DEFAULT 'shop' NOT NULL,
  	"amount" numeric NOT NULL,
  	"compare_at_amount" numeric,
  	"tax_included" boolean DEFAULT false,
  	"active" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "inventory_items" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant_id" integer NOT NULL,
  	"location" varchar DEFAULT 'main' NOT NULL,
  	"quantity" numeric DEFAULT 0 NOT NULL,
  	"reserved" numeric DEFAULT 0,
  	"track_stock" boolean DEFAULT true,
  	"allow_backorder" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "inventory_movements" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant_id" integer NOT NULL,
  	"location" varchar DEFAULT 'main' NOT NULL,
  	"delta" numeric NOT NULL,
  	"reason" "enum_inventory_movements_reason" NOT NULL,
  	"ref" varchar,
  	"note" varchar,
  	"created_by_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "products_variant_options_values" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_variant_options_values_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_variant_options" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_variant_options_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_variants_option_values" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_variants" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_tags" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_version_variant_options_values" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_version_variant_options_values_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_version_variant_options" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_version_variant_options_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_version_variants_option_values" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_version_variants" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_version_tags" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "customers_b2b_documents" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "customers_sessions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "customers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "customer_addresses" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "carts_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "carts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "orders_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "orders_events" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "orders" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payments" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "invoices_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "invoices" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shipping_zones_provinces" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shipping_zones_cities" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shipping_zones" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shipping_methods_customer_types" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shipping_methods_weight_tiers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shipping_methods" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shipping_methods_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shipping_methods_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "coupons_customer_types" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "coupons" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "coupons_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "stock_movements" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "search_synonyms_synonyms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "search_synonyms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notifications" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "audit_log" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shop_settings_payment_gateways" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shop_settings" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "products_variant_options_values" CASCADE;
  DROP TABLE "products_variant_options_values_locales" CASCADE;
  DROP TABLE "products_variant_options" CASCADE;
  DROP TABLE "products_variant_options_locales" CASCADE;
  DROP TABLE "products_variants_option_values" CASCADE;
  DROP TABLE "products_variants" CASCADE;
  DROP TABLE "products_tags" CASCADE;
  DROP TABLE "_products_v_version_variant_options_values" CASCADE;
  DROP TABLE "_products_v_version_variant_options_values_locales" CASCADE;
  DROP TABLE "_products_v_version_variant_options" CASCADE;
  DROP TABLE "_products_v_version_variant_options_locales" CASCADE;
  DROP TABLE "_products_v_version_variants_option_values" CASCADE;
  DROP TABLE "_products_v_version_variants" CASCADE;
  DROP TABLE "_products_v_version_tags" CASCADE;
  DROP TABLE "customers_b2b_documents" CASCADE;
  DROP TABLE "customers_sessions" CASCADE;
  DROP TABLE "customers" CASCADE;
  DROP TABLE "customer_addresses" CASCADE;
  DROP TABLE "carts_items" CASCADE;
  DROP TABLE "carts" CASCADE;
  DROP TABLE "orders_items" CASCADE;
  DROP TABLE "orders_events" CASCADE;
  DROP TABLE "orders" CASCADE;
  DROP TABLE "payments" CASCADE;
  DROP TABLE "invoices_items" CASCADE;
  DROP TABLE "invoices" CASCADE;
  DROP TABLE "shipping_zones_provinces" CASCADE;
  DROP TABLE "shipping_zones_cities" CASCADE;
  DROP TABLE "shipping_zones" CASCADE;
  DROP TABLE "shipping_methods_customer_types" CASCADE;
  DROP TABLE "shipping_methods_weight_tiers" CASCADE;
  DROP TABLE "shipping_methods" CASCADE;
  DROP TABLE "shipping_methods_locales" CASCADE;
  DROP TABLE "shipping_methods_rels" CASCADE;
  DROP TABLE "coupons_customer_types" CASCADE;
  DROP TABLE "coupons" CASCADE;
  DROP TABLE "coupons_rels" CASCADE;
  DROP TABLE "stock_movements" CASCADE;
  DROP TABLE "search_synonyms_synonyms" CASCADE;
  DROP TABLE "search_synonyms" CASCADE;
  DROP TABLE "notifications" CASCADE;
  DROP TABLE "audit_log" CASCADE;
  DROP TABLE "shop_settings_payment_gateways" CASCADE;
  DROP TABLE "shop_settings" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_customers_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_customer_addresses_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_carts_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_orders_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_payments_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_invoices_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_shipping_zones_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_shipping_methods_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_coupons_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_stock_movements_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_search_synonyms_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_notifications_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_audit_log_fk";
  
  ALTER TABLE "payload_preferences_rels" DROP CONSTRAINT "payload_preferences_rels_customers_fk";
  
  ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE text;
  ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'viewer'::text;
  DROP TYPE "public"."enum_users_role";
  CREATE TYPE "public"."enum_users_role" AS ENUM('super-admin', 'admin', 'editor', 'content-creator', 'translator', 'catalog-manager', 'seo-manager', 'commerce-manager', 'support', 'viewer');
  ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'viewer'::"public"."enum_users_role";
  ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE "public"."enum_users_role" USING "role"::"public"."enum_users_role";
  DROP INDEX "products_sku_idx";
  DROP INDEX "products_voltage_level_idx";
  DROP INDEX "_products_v_version_version_sku_idx";
  DROP INDEX "_products_v_version_version_voltage_level_idx";
  DROP INDEX "payload_locked_documents_rels_customers_id_idx";
  DROP INDEX "payload_locked_documents_rels_customer_addresses_id_idx";
  DROP INDEX "payload_locked_documents_rels_carts_id_idx";
  DROP INDEX "payload_locked_documents_rels_orders_id_idx";
  DROP INDEX "payload_locked_documents_rels_payments_id_idx";
  DROP INDEX "payload_locked_documents_rels_invoices_id_idx";
  DROP INDEX "payload_locked_documents_rels_shipping_zones_id_idx";
  DROP INDEX "payload_locked_documents_rels_shipping_methods_id_idx";
  DROP INDEX "payload_locked_documents_rels_coupons_id_idx";
  DROP INDEX "payload_locked_documents_rels_stock_movements_id_idx";
  DROP INDEX "payload_locked_documents_rels_search_synonyms_id_idx";
  DROP INDEX "payload_locked_documents_rels_notifications_id_idx";
  DROP INDEX "payload_locked_documents_rels_audit_log_id_idx";
  DROP INDEX "payload_preferences_rels_customers_id_idx";
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "product_variants_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "prices_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "inventory_items_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "inventory_movements_id" integer;
  ALTER TABLE "product_variants_options" ADD CONSTRAINT "product_variants_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_variants"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "product_variants_locales" ADD CONSTRAINT "product_variants_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_variants"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prices" ADD CONSTRAINT "prices_variant_id_product_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."product_variants"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "inventory_items" ADD CONSTRAINT "inventory_items_variant_id_product_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."product_variants"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "inventory_movements" ADD CONSTRAINT "inventory_movements_variant_id_product_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."product_variants"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "inventory_movements" ADD CONSTRAINT "inventory_movements_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "product_variants_options_order_idx" ON "product_variants_options" USING btree ("_order");
  CREATE INDEX "product_variants_options_parent_id_idx" ON "product_variants_options" USING btree ("_parent_id");
  CREATE INDEX "product_variants_product_idx" ON "product_variants" USING btree ("product_id");
  CREATE UNIQUE INDEX "product_variants_sku_idx" ON "product_variants" USING btree ("sku");
  CREATE INDEX "product_variants_updated_at_idx" ON "product_variants" USING btree ("updated_at");
  CREATE INDEX "product_variants_created_at_idx" ON "product_variants" USING btree ("created_at");
  CREATE UNIQUE INDEX "product_variants_locales_locale_parent_id_unique" ON "product_variants_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "product_variants_locales_parent_id_idx" ON "product_variants_locales" USING btree ("_parent_id");
  CREATE INDEX "prices_variant_idx" ON "prices" USING btree ("variant_id");
  CREATE INDEX "prices_updated_at_idx" ON "prices" USING btree ("updated_at");
  CREATE INDEX "prices_created_at_idx" ON "prices" USING btree ("created_at");
  CREATE INDEX "inventory_items_variant_idx" ON "inventory_items" USING btree ("variant_id");
  CREATE INDEX "inventory_items_updated_at_idx" ON "inventory_items" USING btree ("updated_at");
  CREATE INDEX "inventory_items_created_at_idx" ON "inventory_items" USING btree ("created_at");
  CREATE INDEX "inventory_movements_variant_idx" ON "inventory_movements" USING btree ("variant_id");
  CREATE INDEX "inventory_movements_created_by_idx" ON "inventory_movements" USING btree ("created_by_id");
  CREATE INDEX "inventory_movements_updated_at_idx" ON "inventory_movements" USING btree ("updated_at");
  CREATE INDEX "inventory_movements_created_at_idx" ON "inventory_movements" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_product_variants_fk" FOREIGN KEY ("product_variants_id") REFERENCES "public"."product_variants"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_prices_fk" FOREIGN KEY ("prices_id") REFERENCES "public"."prices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_inventory_items_fk" FOREIGN KEY ("inventory_items_id") REFERENCES "public"."inventory_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_inventory_movements_fk" FOREIGN KEY ("inventory_movements_id") REFERENCES "public"."inventory_movements"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_product_variants_id_idx" ON "payload_locked_documents_rels" USING btree ("product_variants_id");
  CREATE INDEX "payload_locked_documents_rels_prices_id_idx" ON "payload_locked_documents_rels" USING btree ("prices_id");
  CREATE INDEX "payload_locked_documents_rels_inventory_items_id_idx" ON "payload_locked_documents_rels" USING btree ("inventory_items_id");
  CREATE INDEX "payload_locked_documents_rels_inventory_movements_id_idx" ON "payload_locked_documents_rels" USING btree ("inventory_movements_id");
  ALTER TABLE "products_specs" DROP COLUMN "unit";
  ALTER TABLE "products_specs_locales" DROP COLUMN "group";
  ALTER TABLE "products" DROP COLUMN "sku";
  ALTER TABLE "products" DROP COLUMN "product_type";
  ALTER TABLE "products" DROP COLUMN "voltage_level";
  ALTER TABLE "products" DROP COLUMN "unit";
  ALTER TABLE "products" DROP COLUMN "weight_grams";
  ALTER TABLE "products" DROP COLUMN "dimensions_length";
  ALTER TABLE "products" DROP COLUMN "dimensions_width";
  ALTER TABLE "products" DROP COLUMN "dimensions_height";
  ALTER TABLE "products" DROP COLUMN "warranty_months";
  ALTER TABLE "products" DROP COLUMN "country_of_origin";
  ALTER TABLE "products" DROP COLUMN "hs_code";
  ALTER TABLE "products" DROP COLUMN "has_variants";
  ALTER TABLE "products" DROP COLUMN "is_featured";
  ALTER TABLE "_products_v_version_specs" DROP COLUMN "unit";
  ALTER TABLE "_products_v_version_specs_locales" DROP COLUMN "group";
  ALTER TABLE "_products_v" DROP COLUMN "version_sku";
  ALTER TABLE "_products_v" DROP COLUMN "version_product_type";
  ALTER TABLE "_products_v" DROP COLUMN "version_voltage_level";
  ALTER TABLE "_products_v" DROP COLUMN "version_unit";
  ALTER TABLE "_products_v" DROP COLUMN "version_weight_grams";
  ALTER TABLE "_products_v" DROP COLUMN "version_dimensions_length";
  ALTER TABLE "_products_v" DROP COLUMN "version_dimensions_width";
  ALTER TABLE "_products_v" DROP COLUMN "version_dimensions_height";
  ALTER TABLE "_products_v" DROP COLUMN "version_warranty_months";
  ALTER TABLE "_products_v" DROP COLUMN "version_country_of_origin";
  ALTER TABLE "_products_v" DROP COLUMN "version_hs_code";
  ALTER TABLE "_products_v" DROP COLUMN "version_has_variants";
  ALTER TABLE "_products_v" DROP COLUMN "version_is_featured";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "customers_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "customer_addresses_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "carts_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "orders_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "payments_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "invoices_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "shipping_zones_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "shipping_methods_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "coupons_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "stock_movements_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "search_synonyms_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "notifications_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "audit_log_id";
  ALTER TABLE "payload_preferences_rels" DROP COLUMN "customers_id";
  DROP TYPE "public"."enum_products_product_type";
  DROP TYPE "public"."enum_products_voltage_level";
  DROP TYPE "public"."enum_products_unit";
  DROP TYPE "public"."enum__products_v_version_product_type";
  DROP TYPE "public"."enum__products_v_version_voltage_level";
  DROP TYPE "public"."enum__products_v_version_unit";
  DROP TYPE "public"."enum_customers_customer_type";
  DROP TYPE "public"."enum_customers_b2b_status";
  DROP TYPE "public"."enum_orders_customer_type";
  DROP TYPE "public"."enum_orders_payment_method";
  DROP TYPE "public"."enum_orders_status";
  DROP TYPE "public"."enum_orders_payment_status";
  DROP TYPE "public"."enum_payments_gateway";
  DROP TYPE "public"."enum_payments_status";
  DROP TYPE "public"."enum_invoices_invoice_type";
  DROP TYPE "public"."enum_invoices_buyer_buyer_type";
  DROP TYPE "public"."enum_invoices_electronic_invoice_status";
  DROP TYPE "public"."enum_invoices_status";
  DROP TYPE "public"."enum_shipping_methods_customer_types";
  DROP TYPE "public"."enum_shipping_methods_calc_type";
  DROP TYPE "public"."enum_coupons_customer_types";
  DROP TYPE "public"."enum_coupons_discount_type";
  DROP TYPE "public"."enum_stock_movements_type";
  DROP TYPE "public"."enum_notifications_channel";
  DROP TYPE "public"."enum_notifications_status";
  DROP TYPE "public"."enum_shop_settings_currency";`)
}
