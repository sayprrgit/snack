import { createRemoteJWKSet, jwtVerify } from "jose";

type Env = {
  DB: D1Database;
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  ADMIN_EMAIL?: string;
};

type Service = "MIDDAY" | "EVENING";
type Status = "RECEIVED" | "PREPARING" | "READY" | "PICKED_UP";
type DishInput = {
  name: string;
  description: string;
  allergens: string;
  priceCents: number;
  isOnMenu: boolean;
  isAvailable: boolean;
};

class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

const jwksByIssuer = new Map<string, ReturnType<typeof createRemoteJWKSet>>();
const jsonHeaders = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: jsonHeaders });
}

function requireSameOrigin(request: Request): void {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    throw new ApiError(403, "Requête refusée.");
  }
}

async function readJson(request: Request, maxBytes = 20_000): Promise<Record<string, unknown>> {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    throw new ApiError(415, "Format de requête invalide.");
  }
  const body = await readBody(request, maxBytes);
  try {
    const value: unknown = JSON.parse(new TextDecoder().decode(body));
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    return value as Record<string, unknown>;
  } catch {
    throw new ApiError(400, "Le contenu de la requête est invalide.");
  }
}

async function readBody(request: Request, maxBytes: number): Promise<Uint8Array> {
  const declaredLength = request.headers.get("content-length");
  if (declaredLength && Number(declaredLength) > maxBytes) throw new ApiError(413, "La requête est trop volumineuse.");
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new ApiError(413, "La requête est trop volumineuse.");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

function requiredText(value: unknown, label: string, maxLength: number): string {
  if (typeof value !== "string") throw new ApiError(400, `${label} est obligatoire.`);
  const result = value.trim();
  if (!result || result.length > maxLength) throw new ApiError(400, `${label} est invalide.`);
  return result;
}

function parseDish(value: Record<string, unknown>): DishInput {
  const name = requiredText(value.name, "Le nom", 80);
  if (name.length < 2) throw new ApiError(400, "Le nom doit contenir au moins deux caractères.");
  const description = typeof value.description === "string" ? value.description.trim() : "";
  const allergens = typeof value.allergens === "string" ? value.allergens.trim() : "";
  const priceCents = Number(value.priceCents);
  if (description.length > 300 || allergens.length > 300 || !Number.isInteger(priceCents) || priceCents < 1 || priceCents > 100_000) {
    throw new ApiError(400, "Vérifiez la description, les allergènes et le prix.");
  }
  if (typeof value.isOnMenu !== "boolean" || typeof value.isAvailable !== "boolean") {
    throw new ApiError(400, "Le statut du plat est invalide.");
  }
  return { name, description, allergens, priceCents, isOnMenu: value.isOnMenu, isAvailable: value.isAvailable };
}

async function requireAdmin(request: Request, env: Env): Promise<void> {
  // Le contournement n'existe que dans le build Vite local ; le build de production le remplace par false.
  if (import.meta.env.DEV) return;
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD || !env.ADMIN_EMAIL) {
    throw new ApiError(503, "L'accès gérant n'est pas encore configuré.");
  }
  const token = request.headers.get("cf-access-jwt-assertion");
  if (!token) throw new ApiError(401, "Connexion gérant requise.");
  try {
    const accessDomain = new URL(env.ACCESS_TEAM_DOMAIN);
    if (accessDomain.protocol !== "https:" || !accessDomain.hostname.endsWith(".cloudflareaccess.com")) {
      throw new Error("Invalid Access issuer");
    }
    const issuer = accessDomain.origin;
    let jwks = jwksByIssuer.get(issuer);
    if (!jwks) {
      jwks = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
      jwksByIssuer.set(issuer, jwks);
    }
    const { payload } = await jwtVerify(token, jwks, {
      issuer,
      audience: env.ACCESS_AUD,
      algorithms: ["RS256"],
    });
    if (typeof payload.email !== "string" || payload.email.toLowerCase() !== env.ADMIN_EMAIL.toLowerCase()) {
      throw new Error("Unauthorized Access identity");
    }
  } catch {
    throw new ApiError(401, "Connexion gérant requise.");
  }
}

function businessClock(): { date: string; minuteOfDay: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Indian/Reunion",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const fields = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return {
    date: `${fields.year}-${fields.month}-${fields.day}`,
    minuteOfDay: Number(fields.hour) * 60 + Number(fields.minute),
  };
}

function activeService(minuteOfDay: number): Service | null {
  if (minuteOfDay >= 9 * 60 && minuteOfDay < 11 * 60) return "MIDDAY";
  if (minuteOfDay >= 16 * 60 && minuteOfDay < 19 * 60) return "EVENING";
  return null;
}

async function getMenu(env: Env): Promise<Response> {
  const { date, minuteOfDay } = businessClock();
  const result = await env.DB.prepare(
    `SELECT id, name, description, allergens, price_cents, photo_path,
            photo IS NOT NULL AS has_photo, is_available
     FROM dishes WHERE is_on_menu = 1 ORDER BY name`,
  ).all<{
    id: string;
    name: string;
    description: string;
    allergens: string;
    price_cents: number;
    photo_path: string | null;
    has_photo: number;
    is_available: number;
  }>();
  return json({
    dishes: result.results.map((dish) => ({
      id: dish.id,
      name: dish.name,
      description: dish.description,
      allergens: dish.allergens,
      priceCents: dish.price_cents,
      imageUrl: dish.has_photo ? `/api/photos/${encodeURIComponent(dish.id)}` : dish.photo_path,
      isAvailable: Boolean(dish.is_available),
    })),
    service: activeService(minuteOfDay),
    businessDate: date,
  });
}

async function createOrder(request: Request, env: Env): Promise<Response> {
  requireSameOrigin(request);
  const body = await readJson(request);
  const firstName = requiredText(body.firstName, "Le prénom", 60);
  const lastName = requiredText(body.lastName, "Le nom", 60);
  const phone = requiredText(body.phone, "Le téléphone", 20);
  const phoneDigits = phone.replace(/\D/g, "");
  if (phoneDigits.length < 8 || phoneDigits.length > 15) throw new ApiError(400, "Le numéro de téléphone est invalide.");
  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 8) {
    throw new ApiError(400, "Le panier est vide ou invalide.");
  }
  const counts = new Map<string, number>();
  for (const item of body.items) {
    if (!item || typeof item !== "object" || Array.isArray(item)) throw new ApiError(400, "Le panier est invalide.");
    const entry = item as Record<string, unknown>;
    const id = requiredText(entry.dishId, "Le plat", 64);
    const quantity = Number(entry.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) throw new ApiError(400, "La quantité est invalide.");
    counts.set(id, (counts.get(id) ?? 0) + quantity);
    if ((counts.get(id) ?? 0) > 10) throw new ApiError(400, "La quantité maximale par plat est de 10.");
  }
  const { date, minuteOfDay } = businessClock();
  const service = activeService(minuteOfDay);
  if (!service || body.service !== service) throw new ApiError(409, "Les commandes sont fermées pour le moment.");

  const ids = [...counts.keys()];
  const placeholders = ids.map(() => "?").join(",");
  const available = await env.DB.prepare(
    `SELECT id FROM dishes WHERE is_on_menu = 1 AND is_available = 1 AND id IN (${placeholders})`,
  ).bind(...ids).all<{ id: string }>();
  if (available.results.length !== ids.length) throw new ApiError(409, "Un plat du panier n'est plus disponible.");

  const orderId = crypto.randomUUID();
  const statements = [
    env.DB.prepare(
      `INSERT INTO orders (id, business_date, service, customer_first_name, customer_last_name, customer_phone)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).bind(orderId, date, service, firstName, lastName, phone),
    ...[...counts].map(([dishId, quantity]) => env.DB.prepare(
      `INSERT INTO order_items (order_id, dish_id, dish_name, quantity, unit_price_cents)
       SELECT ?, id, name, ?, price_cents FROM dishes WHERE id = ?`,
    ).bind(orderId, quantity, dishId)),
  ];
  try {
    await env.DB.batch(statements);
  } catch (error) {
    if (String(error).includes("dish_unavailable")) throw new ApiError(409, "Un plat du panier n'est plus disponible.");
    throw error;
  }
  const saved = await env.DB.prepare(
    "SELECT dish_name AS name, quantity, unit_price_cents AS priceCents FROM order_items WHERE order_id = ?",
  ).bind(orderId).all<{ name: string; quantity: number; priceCents: number }>();
  const totalCents = saved.results.reduce((sum, item) => sum + item.quantity * item.priceCents, 0);
  return json({ accepted: true, items: saved.results, totalCents, service }, 201);
}

async function getPhoto(id: string, env: Env): Promise<Response> {
  const photo = await env.DB.prepare("SELECT photo, photo_type FROM dishes WHERE id = ? AND photo IS NOT NULL")
    .bind(id).first<{ photo: number[]; photo_type: string }>();
  if (!photo) return new Response("Introuvable", { status: 404 });
  return new Response(new Uint8Array(photo.photo), {
    headers: {
      "content-type": photo.photo_type,
      "cache-control": "public, max-age=60",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; sandbox",
    },
  });
}

async function listDishes(env: Env): Promise<Response> {
  const result = await env.DB.prepare(
    `SELECT id, name, description, allergens, price_cents, photo_path,
            photo IS NOT NULL AS has_photo, is_on_menu, is_available
     FROM dishes ORDER BY name`,
  ).all<{
    id: string;
    name: string;
    description: string;
    allergens: string;
    price_cents: number;
    photo_path: string | null;
    has_photo: number;
    is_on_menu: number;
    is_available: number;
  }>();
  return json(result.results.map((dish) => ({
    id: dish.id,
    name: dish.name,
    description: dish.description,
    allergens: dish.allergens,
    priceCents: dish.price_cents,
    imageUrl: dish.has_photo ? `/api/photos/${encodeURIComponent(dish.id)}` : dish.photo_path,
    isOnMenu: Boolean(dish.is_on_menu),
    isAvailable: Boolean(dish.is_available),
  })));
}

async function saveDish(request: Request, env: Env, id?: string): Promise<Response> {
  requireSameOrigin(request);
  const dish = parseDish(await readJson(request));
  if (id) {
    const result = await env.DB.prepare(
      `UPDATE dishes SET name = ?, description = ?, allergens = ?, price_cents = ?, is_on_menu = ?, is_available = ?
       WHERE id = ?`,
    ).bind(dish.name, dish.description, dish.allergens, dish.priceCents, Number(dish.isOnMenu), Number(dish.isAvailable), id).run();
    if (!result.meta.changes) throw new ApiError(404, "Ce plat n'existe plus.");
    return json({ id, ...dish });
  }
  const newId = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO dishes (id, name, description, allergens, price_cents, is_on_menu, is_available)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).bind(newId, dish.name, dish.description, dish.allergens, dish.priceCents, Number(dish.isOnMenu), Number(dish.isAvailable)).run();
  return json({ id: newId, ...dish }, 201);
}

function imageType(bytes: Uint8Array): string | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if ([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((value, index) => bytes[index] === value)) return "image/png";
  if (String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

async function savePhoto(request: Request, env: Env, id: string): Promise<Response> {
  requireSameOrigin(request);
  const declaredType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (!declaredType || !["image/jpeg", "image/png", "image/webp"].includes(declaredType)) {
    throw new ApiError(415, "Choisissez une image JPG, PNG ou WebP.");
  }
  const bytes = await readBody(request, 1_500_000);
  if (!bytes.byteLength) throw new ApiError(413, "L'image doit peser moins de 1,5 Mo.");
  if (imageType(bytes) !== declaredType) throw new ApiError(415, "Le format réel de l'image ne correspond pas au fichier.");
  // shortcut: photos limitées à 1,5 Mo dans D1 ; migrer vers R2 si les photos ou le volume augmentent.
  const result = await env.DB.prepare(
    "UPDATE dishes SET photo = ?, photo_type = ? WHERE id = ?",
  ).bind(bytes, declaredType, id).run();
  if (!result.meta.changes) throw new ApiError(404, "Ce plat n'existe plus.");
  return json({ imageUrl: `/api/photos/${encodeURIComponent(id)}?v=${Date.now()}` });
}

async function listOrders(env: Env): Promise<Response> {
  const { date } = businessClock();
  const result = await env.DB.prepare(
    `SELECT o.id, o.customer_first_name, o.customer_last_name, o.customer_phone, o.status, o.service, o.created_at,
            i.dish_name, i.quantity, i.unit_price_cents
     FROM orders o JOIN order_items i ON i.order_id = o.id
     WHERE o.business_date = ? ORDER BY o.created_at DESC LIMIT 500`,
  ).bind(date).all<{
    id: string;
    customer_first_name: string;
    customer_last_name: string;
    customer_phone: string;
    status: Status;
    service: Service;
    created_at: string;
    dish_name: string;
    quantity: number;
    unit_price_cents: number;
  }>();
  const orders = new Map<string, {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    status: Status;
    service: Service;
    createdAt: string;
    items: { name: string; quantity: number; priceCents: number }[];
    totalCents: number;
  }>();
  for (const row of result.results) {
    let order = orders.get(row.id);
    if (!order) {
      order = {
        id: row.id,
        firstName: row.customer_first_name,
        lastName: row.customer_last_name,
        phone: row.customer_phone,
        status: row.status,
        service: row.service,
        createdAt: row.created_at,
        items: [],
        totalCents: 0,
      };
      orders.set(row.id, order);
    }
    order.items.push({ name: row.dish_name, quantity: row.quantity, priceCents: row.unit_price_cents });
    order.totalCents += row.quantity * row.unit_price_cents;
  }
  return json([...orders.values()]);
}

async function updateOrder(request: Request, env: Env, id: string): Promise<Response> {
  requireSameOrigin(request);
  const value = await readJson(request);
  const nextStatus = value.status;
  if (!["PREPARING", "READY", "PICKED_UP"].includes(String(nextStatus))) {
    throw new ApiError(400, "Le statut de commande est invalide.");
  }
  const transitions: Record<string, string> = {
    PREPARING: "RECEIVED",
    READY: "PREPARING",
    PICKED_UP: "READY",
  };
  const { date } = businessClock();
  const result = await env.DB.prepare(
    "UPDATE orders SET status = ? WHERE id = ? AND business_date = ? AND status = ?",
  ).bind(nextStatus, id, date, transitions[String(nextStatus)]).run();
  if (!result.meta.changes) throw new ApiError(409, "La commande a déjà changé de statut ou n'est plus du jour.");
  return json({ updated: true });
}

async function handleAdmin(request: Request, env: Env, path: string): Promise<Response> {
  if (path === "/api/admin/dishes" && request.method === "GET") return listDishes(env);
  if (path === "/api/admin/dishes" && request.method === "POST") return saveDish(request, env);
  if (path === "/api/admin/orders" && request.method === "GET") return listOrders(env);
  const photo = path.match(/^\/api\/admin\/dishes\/([^/]+)\/photo$/);
  if (photo && request.method === "POST") return savePhoto(request, env, decodeURIComponent(photo[1]));
  const dish = path.match(/^\/api\/admin\/dishes\/([^/]+)$/);
  if (dish && request.method === "PATCH") return saveDish(request, env, decodeURIComponent(dish[1]));
  if (dish && request.method === "DELETE") {
    requireSameOrigin(request);
    const result = await env.DB.prepare("DELETE FROM dishes WHERE id = ?").bind(decodeURIComponent(dish[1])).run();
    if (!result.meta.changes) throw new ApiError(404, "Ce plat n'existe plus.");
    return json({ deleted: true });
  }
  const order = path.match(/^\/api\/admin\/orders\/([^/]+)$/);
  if (order && request.method === "PATCH") return updateOrder(request, env, decodeURIComponent(order[1]));
  throw new ApiError(404, "Route introuvable.");
}

async function fetchHandler(request: Request, env: Env): Promise<Response> {
  const { pathname } = new URL(request.url);
  try {
    if (pathname === "/api/menu" && request.method === "GET") return await getMenu(env);
    if (pathname === "/api/orders" && request.method === "POST") return await createOrder(request, env);
    const photo = pathname.match(/^\/api\/photos\/([^/]+)$/);
    if (photo && request.method === "GET") return await getPhoto(decodeURIComponent(photo[1]), env);
    if (pathname.startsWith("/api/admin/")) {
      await requireAdmin(request, env);
      return await handleAdmin(request, env, pathname);
    }
    throw new ApiError(404, "Route introuvable.");
  } catch (error) {
    if (error instanceof ApiError) return json({ error: error.message }, error.status);
    return json({ error: "Une erreur est survenue. Réessayez." }, 500);
  }
}

export default {
  fetch: fetchHandler,
  async scheduled(_controller: ScheduledController, env: Env): Promise<void> {
    await env.DB.batch([
      env.DB.prepare(
        `DELETE FROM order_items WHERE order_id IN
         (SELECT id FROM orders WHERE created_at < strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days'))`,
      ),
      env.DB.prepare("DELETE FROM orders WHERE created_at < strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days')"),
    ]);
  },
};
