import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";

export const tables = new Hono()
  .get("/", async (c) => {
    const items = await db.select().from(schema.tables);
    return c.json({ tables: items }, 200);
  })
  .post("/", async (c) => {
    const body = await c.req.json();
    const [table] = await db.insert(schema.tables).values(body).returning();
    return c.json({ table }, 201);
  })
  .put("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [table] = await db.update(schema.tables).set(body).where(eq(schema.tables.id, id)).returning();
    return c.json({ table }, 200);
  })
  .delete("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.tables).where(eq(schema.tables.id, id));
    return c.json({ success: true }, 200);
  })
  // Reservations
  .get("/reservations", async (c) => {
    const items = await db.select().from(schema.reservations);
    return c.json({ reservations: items }, 200);
  })
  .post("/reservations", async (c) => {
    const body = await c.req.json();
    const [res] = await db.insert(schema.reservations).values(body).returning();
    return c.json({ reservation: res }, 201);
  })
  .put("/reservations/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [res] = await db.update(schema.reservations).set(body).where(eq(schema.reservations.id, id)).returning();
    return c.json({ reservation: res }, 200);
  });
