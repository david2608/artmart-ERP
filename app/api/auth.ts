import { getD1 } from "../../db/d1";

export const OWNER_EMAIL = "pedanyandavid@gmail.com";
const INITIAL_USERS = [
  { email: OWNER_EMAIL, name: "Դավիթ" },
  { email: "rozapedanyan@gmail.com", name: "Ռոզա" },
  { email: "dianaalmastyandiana@gmail.com", name: "Դիանա" },
] as const;

export async function ensureUsersTable() {
  const db = await getD1();
  await db.prepare(`CREATE TABLE IF NOT EXISTS app_users (
    id text PRIMARY KEY NOT NULL,
    email text UNIQUE NOT NULL,
    name text DEFAULT '' NOT NULL,
    role text DEFAULT 'member' NOT NULL,
    status text DEFAULT 'active' NOT NULL,
    created_at text DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at text DEFAULT CURRENT_TIMESTAMP NOT NULL
  )`).run();
  await db.batch(INITIAL_USERS.map((user) => db.prepare("INSERT OR IGNORE INTO app_users (id, email, name, role, status) VALUES (?, ?, ?, 'member', 'active')")
    .bind(crypto.randomUUID(), user.email, user.name)));
  return db;
}

export async function requireAppUser(request: Request) {
  const email = request.headers.get("oai-authenticated-user-email")?.trim().toLowerCase();
  if (!email) throw new Response("Authentication required", { status: 401 });
  const db = await ensureUsersTable();
  const user = await db.prepare("SELECT * FROM app_users WHERE lower(email) = ? AND status = 'active'").bind(email).first<Record<string, unknown>>();
  if (!user) throw new Response("This account is not allowed", { status: 403 });
  return { db, email, user };
}

export function authError(error: unknown) {
  if (error instanceof Response) return error;
  return Response.json({ error: error instanceof Error ? error.message : "Unexpected error" }, { status: 500 });
}
