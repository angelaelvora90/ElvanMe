import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  phone: text('phone'),
  notificationSms: boolean('notification_sms').default(true).notNull(),
  notificationEmail: boolean('notification_email').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  trackingCode: text('tracking_code').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  userUid: text('user_uid').notNull(),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone').notNull(),
  paymentMethod: text('payment_method').notNull(), // 'orange_money' | 'mtn_momo' | 'free_cv'
  paymentPhone: text('payment_phone').notNull(),
  paymentReference: text('payment_reference').notNull(),
  paymentStatus: text('payment_status').notNull().default('verified'),
  status: text('status').notNull().default('received'), // 'received' | 'sketching' | 'designing' | 'review' | 'delivered'
  totalAmountXaf: integer('total_amount_xaf').notNull(),
  briefNotes: text('brief_notes'),
  estimatedDelivery: text('estimated_delivery').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id)
    .notNull(),
  productId: text('product_id').notNull(),
  productTitle: text('product_title').notNull(),
  category: text('category').notNull(),
  unitPriceXaf: integer('unit_price_xaf').notNull(),
  quantity: integer('quantity').notNull().default(1),
  customText: text('custom_text'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orderEvents = pgTable('order_events', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id)
    .notNull(),
  stage: text('stage').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const chatMessages = pgTable('chat_messages', {
  id: serial('id').primaryKey(),
  roomUid: text('room_uid').notNull(),
  senderUid: text('sender_uid').notNull(),
  senderName: text('sender_name').notNull(),
  senderRole: text('sender_role').notNull().default('client'), // 'client' | 'studio'
  orderTrackingCode: text('order_tracking_code'),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  category: text('category').notNull().default('order'), // 'order' | 'payment' | 'promo' | 'support'
  trackingCode: text('tracking_code'),
  isRead: boolean('is_read').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  items: many(orderItems),
  events: many(orderEvents),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
}));

export const orderEventsRelations = relations(orderEvents, ({ one }) => ({
  order: one(orders, {
    fields: [orderEvents.orderId],
    references: [orders.id],
  }),
}));
