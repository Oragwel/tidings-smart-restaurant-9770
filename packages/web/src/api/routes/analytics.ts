import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { sql } from "drizzle-orm";

export const analytics = new Hono()
  .get("/summary", async (c) => {
    const [orderCount] = await db.select({ count: sql<number>`count(*)` }).from(schema.orders);
    const [billTotal] = await db.select({ total: sql<number>`sum(total)` }).from(schema.bills).where(sql`payment_status = 'paid'`);
    const [customerCount] = await db.select({ count: sql<number>`count(*)` }).from(schema.customers);
    const [staffCount] = await db.select({ count: sql<number>`count(*)` }).from(schema.staff).where(sql`status = 'active'`);
    const [roomCount] = await db.select({ count: sql<number>`count(*)` }).from(schema.rooms);
    const [occupiedRooms] = await db.select({ count: sql<number>`count(*)` }).from(schema.rooms).where(sql`status = 'occupied'`);
    const [pendingOrders] = await db.select({ count: sql<number>`count(*)` }).from(schema.orders).where(sql`status IN ('pending','preparing')`);
    const [reservationCount] = await db.select({ count: sql<number>`count(*)` }).from(schema.reservations).where(sql`status = 'confirmed'`);

    return c.json({
      summary: {
        totalOrders: orderCount?.count ?? 0,
        totalRevenue: billTotal?.total ?? 0,
        totalCustomers: customerCount?.count ?? 0,
        activeStaff: staffCount?.count ?? 0,
        totalRooms: roomCount?.count ?? 0,
        occupiedRooms: occupiedRooms?.count ?? 0,
        pendingOrders: pendingOrders?.count ?? 0,
        confirmedReservations: reservationCount?.count ?? 0,
      }
    }, 200);
  })
  .get("/top-dishes", async (c) => {
    const dishes = await db
      .select({
        menuItemId: schema.orderItems.menuItemId,
        name: schema.menuItems.name,
        totalOrdered: sql<number>`sum(${schema.orderItems.quantity})`,
        totalRevenue: sql<number>`sum(${schema.orderItems.quantity} * ${schema.orderItems.unitPrice})`,
      })
      .from(schema.orderItems)
      .leftJoin(schema.menuItems, sql`${schema.orderItems.menuItemId} = ${schema.menuItems.id}`)
      .groupBy(schema.orderItems.menuItemId, schema.menuItems.name)
      .orderBy(sql`sum(${schema.orderItems.quantity}) DESC`)
      .limit(10);
    return c.json({ dishes }, 200);
  })
  .get("/recent-orders", async (c) => {
    const recentOrders = await db.select().from(schema.orders).orderBy(sql`created_at DESC`).limit(10);
    return c.json({ orders: recentOrders }, 200);
  })
  .get("/inventory-alerts", async (c) => {
    const lowStock = await db.select().from(schema.inventoryItems).where(sql`current_stock <= min_stock`);
    return c.json({ alerts: lowStock }, 200);
  });
