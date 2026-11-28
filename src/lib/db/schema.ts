import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgSequence,
  pgTable,
  text,
  timestamp,
  uuid,
  index,
} from 'drizzle-orm/pg-core';

export const orderStatus = pgEnum('order_status', [
  'nuevo',
  'cotizado',
  'comprobante_recibido',
  'pagado',
  'enviado',
  'entregado',
  'cancelado',
]);
export type OrderStatus = (typeof orderStatus.enumValues)[number];

export const leadKind = pgEnum('lead_kind', ['distribuidor', 'mayoreo']);
export const leadStatus = pgEnum('lead_status', ['nuevo', 'contactado', 'en_negociacion', 'cerrado', 'descartado']);
export type LeadStatus = (typeof leadStatus.enumValues)[number];
export const availabilityState = pgEnum('availability_state', ['disponible', 'agotado', 'temporada']);
export type AvailabilityState = (typeof availabilityState.enumValues)[number];
export const localeEnum = pgEnum('locale', ['es', 'en']);

export const orderNumberSeq = pgSequence('order_number_seq', { startWith: 1001 });

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();

export const orders = pgTable(
  'orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    number: text('number').notNull().unique(),
    token: text('token').notNull().unique(),
    idempotencyKey: text('idempotency_key').notNull().unique(),
    locale: localeEnum('locale').notNull(),
    status: orderStatus('status').notNull().default('nuevo'),
    customerName: text('customer_name').notNull(),
    phone: text('phone').notNull(),
    email: text('email'),
    city: text('city').notNull(),
    state: text('state').notNull(),
    postalCode: text('postal_code').notNull(),
    isBusiness: boolean('is_business').notNull().default(false),
    businessName: text('business_name'),
    rfc: text('rfc'),
    notes: text('notes'),
    estimateSubtotal: integer('estimate_subtotal').notNull(),
    shippingCentavos: integer('shipping_centavos'),
    totalCentavos: integer('total_centavos'),
    receiptBlobPath: text('receipt_blob_path'),
    carrier: text('carrier'),
    trackingNumber: text('tracking_number'),
    ipHash: text('ip_hash').notNull(),
    createdAt: createdAt(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('orders_ip_created_idx').on(t.ipHash, t.createdAt), index('orders_status_idx').on(t.status)],
);

export const orderItems = pgTable('order_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  productId: text('product_id').notNull(),
  qty: integer('qty').notNull(),
  tier: text('tier', { enum: ['menudeo', 'mayoreo', 'manual'] }).notNull(),
  unitPrice: integer('unit_price').notNull(),
  lineTotal: integer('line_total').notNull(),
});

export const orderEvents = pgTable('order_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  type: text('type', {
    enum: ['created', 'quoted', 'status_changed', 'receipt_uploaded', 'items_edited'],
  }).notNull(),
  fromStatus: orderStatus('from_status'),
  toStatus: orderStatus('to_status'),
  actor: text('actor').notNull(),
  data: jsonb('data'),
  createdAt: createdAt(),
});

export const leads = pgTable(
  'leads',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    kind: leadKind('kind').notNull(),
    name: text('name').notNull(),
    businessName: text('business_name'),
    phone: text('phone').notNull(),
    email: text('email'),
    city: text('city').notNull(),
    state: text('state').notNull(),
    channels: text('channels'),
    monthlyVolume: text('monthly_volume'),
    message: text('message'),
    locale: localeEnum('locale').notNull(),
    status: leadStatus('status').notNull().default('nuevo'),
    ipHash: text('ip_hash').notNull(),
    createdAt: createdAt(),
  },
  (t) => [index('leads_ip_created_idx').on(t.ipHash, t.createdAt)],
);

export const availability = pgTable('availability', {
  productId: text('product_id').primaryKey(),
  state: availabilityState('state').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const adminUsers = pgTable('admin_users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  createdAt: createdAt(),
});
