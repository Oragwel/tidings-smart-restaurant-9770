import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";

export const bills = new Hono()
  .get("/", async (c) => {
    const items = await db.select().from(schema.bills);
    return c.json({ bills: items }, 200);
  })
  .post("/", async (c) => {
    const body = await c.req.json();
    const [bill] = await db.insert(schema.bills).values(body).returning();
    return c.json({ bill }, 201);
  })
  .put("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [bill] = await db.update(schema.bills).set(body).where(eq(schema.bills.id, id)).returning();
    return c.json({ bill }, 200);
  })
  .get("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const [bill] = await db.select().from(schema.bills).where(eq(schema.bills.id, id));
    return c.json({ bill }, 200);
  });
