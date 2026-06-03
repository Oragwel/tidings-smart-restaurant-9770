import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";

export const menu = new Hono()
  .get("/categories", async (c) => {
    const cats = await db.select().from(schema.menuCategories);
    return c.json({ categories: cats }, 200);
  })
  .post("/categories", async (c) => {
    const body = await c.req.json();
    const [cat] = await db.insert(schema.menuCategories).values(body).returning();
    return c.json({ category: cat }, 201);
  })
  .get("/items", async (c) => {
    const items = await db.select().from(schema.menuItems);
    return c.json({ items }, 200);
  })
  .post("/items", async (c) => {
    const body = await c.req.json();
    const [item] = await db.insert(schema.menuItems).values(body).returning();
    return c.json({ item }, 201);
  })
  .put("/items/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [item] = await db.update(schema.menuItems).set(body).where(eq(schema.menuItems.id, id)).returning();
    return c.json({ item }, 200);
  })
  .delete("/items/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.menuItems).where(eq(schema.menuItems.id, id));
    return c.json({ success: true }, 200);
  });
