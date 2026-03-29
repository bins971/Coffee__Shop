import { pgTable, serial, text, varchar, integer, boolean, timestamp, jsonb, pgEnum, real } from 'drizzle-orm/pg-core';

export const roleEnum = pgEnum('role_enum', ['admin', 'manager', 'staff']);
export const categoryEnum = pgEnum('category_enum', ['hot', 'iced', 'food']);
export const statusEnum = pgEnum('status_enum', ['pending', 'completed', 'cancelled']);

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: text('password').notNull(),
  role: roleEnum('role').default('staff'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  externalId: integer('external_id').unique(), // To maintain legacy product IDs if necessary
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description').notNull(),
  price: real('price').notNull(),
  category: categoryEnum('category').notNull(),
  image: text('image').notNull(),
  stock: integer('stock').default(50),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  customerName: varchar('customer_name', { length: 255 }).notNull(),
  customerEmail: varchar('customer_email', { length: 255 }).notNull(),
  items: jsonb('items').notNull(),
  totalAmount: real('total_amount').notNull(),
  status: statusEnum('status').default('pending'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});
