import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";

export const orders = new Hono()
  .get("/", async (c) => {
    const items = await db.select().from(schema.orders);
    return c.json({ orders: items }, 200);
  })
  .post("/", async (c) => {
    const body = await c.req.json();
    const { items: orderItems, ...orderData } = body;
    const [order] = await db.insert(schema.orders).values(orderData).returning();
    if (orderItems?.length) {
      await db.insert(schema.orderItems).values(
        orderItems.map((i: any) => ({ ...i, orderId: order.id }))
      );
    }
    return c.json({ order }, 201);
  })
  .get("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const [order] = await db.select().from(schema.orders).where(eq(schema.orders.id, id));
    const items = await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, id));
    return c.json({ order, items }, 200);
  })
  .put("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [order] = await db.update(schema.orders).set({ ...body, updatedAt: new Date() }).where(eq(schema.orders.id, id)).returning();
    return c.json({ order }, 200);
  })
  .delete("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.orderItems).where(eq(schema.orderItems.orderId, id));
    await db.delete(schema.orders).where(eq(schema.orders.id, id));
    return c.json({ success: true }, 200);
  })
  .get("/:id/items", async (c) => {
    const id = parseInt(c.req.param("id"));
    const items = await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, id));
    return c.json({ items }, 200);
  })
  .put("/items/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [item] = await db.update(schema.orderItems).set(body).where(eq(schema.orderItems.id, id)).returning();
    return c.json({ item }, 200);
  });
