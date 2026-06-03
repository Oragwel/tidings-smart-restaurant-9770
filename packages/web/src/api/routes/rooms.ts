import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";

export const rooms = new Hono()
  .get("/", async (c) => {
    const items = await db.select().from(schema.rooms);
    return c.json({ rooms: items }, 200);
  })
  .post("/", async (c) => {
    const body = await c.req.json();
    const [room] = await db.insert(schema.rooms).values(body).returning();
    return c.json({ room }, 201);
  })
  .put("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [room] = await db.update(schema.rooms).set(body).where(eq(schema.rooms.id, id)).returning();
    return c.json({ room }, 200);
  })
  .delete("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.rooms).where(eq(schema.rooms.id, id));
    return c.json({ success: true }, 200);
  })
  // Bookings
  .get("/bookings", async (c) => {
    const items = await db.select().from(schema.roomBookings);
    return c.json({ bookings: items }, 200);
  })
  .post("/bookings", async (c) => {
    const body = await c.req.json();
    const [booking] = await db.insert(schema.roomBookings).values(body).returning();
    // Update room status
    if (booking.status === "checked-in") {
      await db.update(schema.rooms).set({ status: "occupied" }).where(eq(schema.rooms.id, booking.roomId!));
    }
    return c.json({ booking }, 201);
  })
  .put("/bookings/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [booking] = await db.update(schema.roomBookings).set(body).where(eq(schema.roomBookings.id, id)).returning();
    if (body.status === "checked-out") {
      await db.update(schema.rooms).set({ status: "cleaning" }).where(eq(schema.rooms.id, booking.roomId!));
    }
    return c.json({ booking }, 200);
  })
  // Housekeeping
  .get("/housekeeping", async (c) => {
    const items = await db.select().from(schema.housekeepingTasks);
    return c.json({ tasks: items }, 200);
  })
  .post("/housekeeping", async (c) => {
    const body = await c.req.json();
    const [task] = await db.insert(schema.housekeepingTasks).values(body).returning();
    return c.json({ task }, 201);
  })
  .put("/housekeeping/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const updates = body.status === "done" ? { ...body, completedAt: new Date() } : body;
    const [task] = await db.update(schema.housekeepingTasks).set(updates).where(eq(schema.housekeepingTasks.id, id)).returning();
    return c.json({ task }, 200);
  });
