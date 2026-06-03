import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

// ─── Staff & Users ───────────────────────────────────────────────
export const staff = sqliteTable("staff", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  role: text("role").notNull(), // manager | waiter | cashier | chef | housekeeper | receptionist
  phone: text("phone"),
  email: text("email"),
  salary: real("salary"),
  shift: text("shift"), // morning | afternoon | night
  status: text("status").notNull().default("active"), // active | inactive
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── Menu Categories ─────────────────────────────────────────────
export const menuCategories = sqliteTable("menu_categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description"),
  icon: text("icon"),
});

// ─── Menu Items ──────────────────────────────────────────────────
export const menuItems = sqliteTable("menu_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  categoryId: integer("category_id").references(() => menuCategories.id),
  name: text("name").notNull(),
  nameAr: text("name_ar"), // Somali/Arabic name
  description: text("description"),
  price: real("price").notNull(),
  cost: real("cost"),
  image: text("image"),
  isAvailable: integer("is_available", { mode: "boolean" }).notNull().default(true),
  isSpecial: integer("is_special", { mode: "boolean" }).default(false),
  prepTime: integer("prep_time"), // minutes
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── Tables ──────────────────────────────────────────────────────
export const tables = sqliteTable("tables", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  number: text("number").notNull().unique(),
  capacity: integer("capacity").notNull(),
  status: text("status").notNull().default("available"), // available | occupied | reserved | cleaning
  section: text("section"), // indoor | outdoor | vip
});

// ─── Reservations ────────────────────────────────────────────────
export const reservations = sqliteTable("reservations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  tableId: integer("table_id").references(() => tables.id),
  customerId: integer("customer_id").references(() => customers.id),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone"),
  partySize: integer("party_size").notNull(),
  date: text("date").notNull(), // ISO date string
  time: text("time").notNull(),
  status: text("status").notNull().default("confirmed"), // confirmed | cancelled | completed | no-show
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── Orders ──────────────────────────────────────────────────────
export const orders = sqliteTable("orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  tableId: integer("table_id").references(() => tables.id),
  staffId: integer("staff_id").references(() => staff.id),
  customerId: integer("customer_id").references(() => customers.id),
  status: text("status").notNull().default("pending"), // pending | preparing | ready | served | cancelled
  type: text("type").notNull().default("dine-in"), // dine-in | takeaway | delivery
  notes: text("notes"),
  total: real("total").default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── Order Items ─────────────────────────────────────────────────
export const orderItems = sqliteTable("order_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("order_id").references(() => orders.id),
  menuItemId: integer("menu_item_id").references(() => menuItems.id),
  quantity: integer("quantity").notNull().default(1),
  unitPrice: real("unit_price").notNull(),
  notes: text("notes"),
  status: text("status").notNull().default("pending"), // pending | preparing | ready
});

// ─── Bills ───────────────────────────────────────────────────────
export const bills = sqliteTable("bills", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("order_id").references(() => orders.id),
  subtotal: real("subtotal").notNull(),
  tax: real("tax").default(0),
  discount: real("discount").default(0),
  total: real("total").notNull(),
  paymentMethod: text("payment_method"), // cash | mpesa | card
  paymentStatus: text("payment_status").notNull().default("pending"), // pending | paid | refunded
  mpesaRef: text("mpesa_ref"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── Rooms ───────────────────────────────────────────────────────
export const rooms = sqliteTable("rooms", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  number: text("number").notNull().unique(),
  type: text("type").notNull(), // single | double | suite | deluxe
  floor: integer("floor").default(1),
  pricePerNight: real("price_per_night").notNull(),
  status: text("status").notNull().default("available"), // available | occupied | maintenance | cleaning
  amenities: text("amenities"), // JSON string
  description: text("description"),
});

// ─── Room Bookings ───────────────────────────────────────────────
export const roomBookings = sqliteTable("room_bookings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  roomId: integer("room_id").references(() => rooms.id),
  customerId: integer("customer_id").references(() => customers.id),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone"),
  customerEmail: text("customer_email"),
  checkIn: text("check_in").notNull(), // ISO date
  checkOut: text("check_out").notNull(), // ISO date
  nights: integer("nights").notNull(),
  totalAmount: real("total_amount").notNull(),
  status: text("status").notNull().default("confirmed"), // confirmed | checked-in | checked-out | cancelled
  paymentStatus: text("payment_status").notNull().default("pending"),
  paymentMethod: text("payment_method"),
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── Housekeeping ────────────────────────────────────────────────
export const housekeepingTasks = sqliteTable("housekeeping_tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  roomId: integer("room_id").references(() => rooms.id),
  assignedTo: integer("assigned_to").references(() => staff.id),
  task: text("task").notNull(), // cleaning | laundry | restocking | maintenance
  status: text("status").notNull().default("pending"), // pending | in-progress | done
  priority: text("priority").notNull().default("normal"), // low | normal | high | urgent
  notes: text("notes"),
  scheduledFor: text("scheduled_for"),
  completedAt: integer("completed_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── Customers ───────────────────────────────────────────────────
export const customers = sqliteTable("customers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  phone: text("phone"),
  email: text("email"),
  nationality: text("nationality"),
  loyaltyPoints: integer("loyalty_points").default(0),
  totalVisits: integer("total_visits").default(0),
  totalSpent: real("total_spent").default(0),
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── Inventory ───────────────────────────────────────────────────
export const inventoryItems = sqliteTable("inventory_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  category: text("category"), // produce | meat | dairy | spices | beverages | other
  unit: text("unit").notNull(), // kg | litre | pieces | pack
  currentStock: real("current_stock").notNull().default(0),
  minStock: real("min_stock").notNull().default(0),
  costPerUnit: real("cost_per_unit"),
  supplier: text("supplier"),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});
