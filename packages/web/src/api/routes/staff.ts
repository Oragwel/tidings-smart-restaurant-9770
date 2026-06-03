import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";

export const staff = new Hono()
  .get("/", async (c) => {
    const items = await db.select().from(schema.staff);
    return c.json({ staff: items }, 200);
  })
  .post("/", async (c) => {
    const body = await c.req.json();
    const [member] = await db.insert(schema.staff).values(body).returning();
    return c.json({ staff: member }, 201);
  })
  .put("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [member] = await db.update(schema.staff).set(body).where(eq(schema.staff.id, id)).returning();
    return c.json({ staff: member }, 200);
  })
  .delete("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.staff).where(eq(schema.staff.id, id));
    return c.json({ success: true }, 200);
  });
