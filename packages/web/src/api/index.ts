import { Hono } from 'hono';
import { cors } from "hono/cors";
import { menu } from "./routes/menu";
import { tables } from "./routes/tables";
import { orders } from "./routes/orders";
import { bills } from "./routes/bills";
import { rooms } from "./routes/rooms";
import { staff } from "./routes/staff";
import { inventory } from "./routes/inventory";
import { customers } from "./routes/customers";
import { analytics } from "./routes/analytics";
import { seed } from "./routes/seed";

const app = new Hono()
  .basePath('api')
  .use(cors({ origin: (origin) => origin ?? "*", credentials: true, exposeHeaders: ["set-auth-token"] }))
  .get('/ping', (c) => c.json({ message: `Pong! ${Date.now()}` }, 200))
  .get('/health', (c) => c.json({ status: 'ok' }, 200))
  .route('/menu', menu)
  .route('/tables', tables)
  .route('/orders', orders)
  .route('/bills', bills)
  .route('/rooms', rooms)
  .route('/staff', staff)
  .route('/inventory', inventory)
  .route('/customers', customers)
  .route('/analytics', analytics)
  .route('/seed', seed);

export type AppType = typeof app;
export default app;
