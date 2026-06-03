import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";

export const inventory = new Hono()
  .get("/", async (c) => {
    const items = await db.select().from(schema.inventoryItems);
    return c.json({ items }, 200);
  })
  .post("/", async (c) => {
    const body = await c.req.json();
    const [item] = await db.insert(schema.inventoryItems).values(body).returning();
    return c.json({ item }, 201);
  })
  .put("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [item] = await db.update(schema.inventoryItems).set({ ...body, updatedAt: new Date() }).where(eq(schema.inventoryItems.id, id)).returning();
    return c.json({ item }, 200);
  })
  .delete("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.inventoryItems).where(eq(schema.inventoryItems.id, id));
    return c.json({ success: true }, 200);
  });
