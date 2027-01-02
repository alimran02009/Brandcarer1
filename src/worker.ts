interface D1Result {
  success: boolean;
  meta?: { changes?: number };
}

interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<D1Result>;
}

interface D1Database {
  prepare(query: string): D1Statement;
}

interface Env {
  DB: D1Database;
  ASSETS: { fetch(request: Request): Promise<Response> };
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
  SESSION_SECRET?: string;
}

const SESSION_COOKIE = "brandcarer_owner_session";
const SESSION_SECONDS = 8 * 60 * 60;

function json(data: unknown, status = 200, headers: HeadersInit = {}): Response {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Content-Type", "application/json; charset=utf-8");
  responseHeaders.set("Cache-Control", "no-store");
  responseHeaders.set("X-Content-Type-Options", "nosniff");
  return new Response(JSON.stringify(data), { status, headers: responseHeaders });
}

function base64UrlEncode(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function base64UrlDecode(value: string): string {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

async function sign(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  let binary = "";
  for (const byte of new Uint8Array(signature)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function safeEqual(left: string, right: string): boolean {
  const a = new TextEncoder().encode(left);
  const b = new TextEncoder().encode(right);
  let difference = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i++) {
    difference |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return difference === 0;
}

function cookieValue(request: Request, name: string): string | null {
  const cookieHeader = request.headers.get("Cookie") ?? "";
  for (const part of cookieHeader.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0) continue;
    if (part.slice(0, separator).trim() === name) {
      return part.slice(separator + 1).trim();
    }
  }
  return null;
}

function sessionCookie(token: string, maxAge: number): string {
  return `${SESSION_COOKIE}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
}

async function createSession(email: string, secret: string): Promise<string> {
  const payload = base64UrlEncode(JSON.stringify({
    email,
    exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS,
  }));
  return `${payload}.${await sign(payload, secret)}`;
}

async function getSessionEmail(request: Request, env: Env): Promise<string | null> {
  if (!env.SESSION_SECRET) return null;
  const token = cookieValue(request, SESSION_COOKIE);
  if (!token) return null;
  const separator = token.lastIndexOf(".");
  if (separator < 1) return null;
  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (!safeEqual(signature, await sign(payload, env.SESSION_SECRET))) return null;
  try {
    const session = JSON.parse(base64UrlDecode(payload)) as { email?: string; exp?: number };
    if (typeof session.email !== "string" || typeof session.exp !== "number") return null;
    if (session.exp < Math.floor(Date.now() / 1000)) return null;
    if (session.email.toLowerCase() !== (env.ADMIN_EMAIL ?? "").toLowerCase()) return null;
    return session.email;
  } catch {
    return null;
  }
}

function sameOrigin(request: Request, url: URL): boolean {
  const origin = request.headers.get("Origin");
  return !origin || origin === url.origin;
}

async function readContactEmail(env: Env): Promise<string> {
  const row = await env.DB.prepare(
    "SELECT setting_value FROM site_settings WHERE setting_key = ?1",
  ).bind("contact_email").first<{ setting_value: string }>();
  return row?.setting_value ?? "";
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health" && request.method === "GET") {
      try {
        await env.DB.prepare("SELECT 1 AS ok").first();
        return json({ ok: true, service: "BrandCarer API", database: "connected" });
      } catch {
        return json({ ok: false, service: "BrandCarer API", database: "error" }, 503);
      }
    }

    if (url.pathname.startsWith("/api/")) {
      if (request.method !== "GET" && !sameOrigin(request, url)) {
        return json({ error: "Request origin is not allowed." }, 403);
      }

      if (url.pathname === "/api/admin/session" && request.method === "GET") {
        const email = await getSessionEmail(request, env);
        if (!email) return json({ authenticated: false });
        try {
          return json({
            authenticated: true,
            settings: { contact_email: await readContactEmail(env) },
          });
        } catch {
          return json({ error: "Could not load admin settings." }, 503);
        }
      }

      if (url.pathname === "/api/admin/login" && request.method === "POST") {
        if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
          return json({ error: "Owner sign-in is not configured yet. Add the required Worker secrets and variables." }, 503);
        }
        let body: { email?: unknown; password?: unknown };
        try {
          body = await request.json() as { email?: unknown; password?: unknown };
        } catch {
          return json({ error: "Please enter a valid email and password." }, 400);
        }
        if (typeof body.email !== "string" || typeof body.password !== "string") {
          return json({ error: "Please enter a valid email and password." }, 400);
        }
        const emailMatches = safeEqual(body.email.trim().toLowerCase(), env.ADMIN_EMAIL.trim().toLowerCase());
        const passwordMatches = safeEqual(body.password, env.ADMIN_PASSWORD);
        if (!emailMatches || !passwordMatches) {
          return json({ error: "Email or password is incorrect." }, 401);
        }
        const token = await createSession(env.ADMIN_EMAIL, env.SESSION_SECRET);
        return json(
          { authenticated: true },
          200,
          { "Set-Cookie": sessionCookie(token, SESSION_SECONDS) },
        );
      }

      if (url.pathname === "/api/admin/logout" && request.method === "POST") {
        return json(
          { success: true },
          200,
          { "Set-Cookie": sessionCookie("", 0) },
        );
      }

      if (url.pathname === "/api/admin/settings" && request.method === "PUT") {
        const email = await getSessionEmail(request, env);
        if (!email) return json({ error: "Please sign in again." }, 401);
        let body: { contact_email?: unknown };
        try {
          body = await request.json() as { contact_email?: unknown };
        } catch {
          return json({ error: "Invalid settings data." }, 400);
        }
        if (typeof body.contact_email !== "string") {
          return json({ error: "Contact email must be text." }, 400);
        }
        const contactEmail = body.contact_email.trim();
        if (contactEmail.length > 254 || (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail))) {
          return json({ error: "Please enter a valid contact email address." }, 400);
        }
        try {
          if (contactEmail) {
            await env.DB.prepare(
              "INSERT INTO site_settings (setting_key, setting_value, updated_at) VALUES (?1, ?2, CURRENT_TIMESTAMP) ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = CURRENT_TIMESTAMP",
            ).bind("contact_email", contactEmail).run();
          } else {
            await env.DB.prepare(
              "DELETE FROM site_settings WHERE setting_key = ?1",
            ).bind("contact_email").run();
          }
          return json({ success: true });
        } catch {
          return json({ error: "Could not save settings. Please try again." }, 503);
        }
      }

      return json({ error: "API route not found" }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};
