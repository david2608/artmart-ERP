import { getD1 } from "../../../db/d1";

const configs = {
  teachers: { table: "teachers", fields: ["name", "specialty", "email", "phone", "legal_name", "tax_id", "bank_account", "fee", "paid_amount", "payment_status", "status"] },
  courses: { table: "courses", fields: ["name", "teacher_id", "duration_weeks", "start_date", "end_date", "capacity", "default_class_minutes", "location", "status", "program", "assignments"] },
  students: { table: "students", fields: ["name", "email", "phone", "passport", "instagram", "course_id", "status", "history_note"] },
  finance: { table: "finance_entries", fields: ["kind", "category", "amount", "date", "counterparty_type", "counterparty_id", "status", "note"] },
  events: { table: "calendar_events", fields: ["title", "course_id", "teacher_id", "start_at", "end_at", "location", "status", "sync_status"] },
  reminders: { table: "reminders", fields: ["title", "due_at", "repeat_rule", "linked_type", "linked_id", "status", "priority"] },
} as const;

type Entity = keyof typeof configs;

function entityFrom(request: Request): Entity | null {
  const entity = new URL(request.url).searchParams.get("entity") as Entity | null;
  return entity && entity in configs ? entity : null;
}

function snake(key: string) { return key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`); }
function camel(key: string) { return key.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase()); }
function normalize(row: Record<string, unknown>) { return Object.fromEntries(Object.entries(row).map(([key, value]) => [camel(key), value])); }

function clean(entity: Entity, data: Record<string, unknown>) {
  const allowed = new Set<string>(configs[entity].fields);
  return Object.fromEntries(Object.entries(data).map(([key, value]) => [snake(key), value]).filter(([key]) => allowed.has(key)));
}

export async function GET(request: Request) {
  try {
    const entity = entityFrom(request);
    if (!entity) return Response.json({ error: "Invalid entity" }, { status: 400 });
    const db = await getD1();
    const result = await db.prepare(`SELECT * FROM ${configs[entity].table} ORDER BY created_at DESC`).all<Record<string, unknown>>();
    return Response.json({ rows: (result.results ?? []).map(normalize) });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : "Unexpected error" }, { status: 500 }); }
}

export async function POST(request: Request) {
  try {
    const entity = entityFrom(request);
    if (!entity) return Response.json({ error: "Invalid entity" }, { status: 400 });
    const data = clean(entity, await request.json() as Record<string, unknown>);
    const id = crypto.randomUUID();
    const columns = ["id", ...Object.keys(data)];
    const values = [id, ...Object.values(data)];
    const db = await getD1();
    await db.prepare(`INSERT INTO ${configs[entity].table} (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`).bind(...values).run();
    const row = await db.prepare(`SELECT * FROM ${configs[entity].table} WHERE id = ?`).bind(id).first<Record<string, unknown>>();
    return Response.json({ row: row ? normalize(row) : null }, { status: 201 });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : "Unexpected error" }, { status: 500 }); }
}

export async function PATCH(request: Request) {
  try {
    const entity = entityFrom(request);
    if (!entity) return Response.json({ error: "Invalid entity" }, { status: 400 });
    const body = await request.json() as { id?: string; data?: Record<string, unknown> };
    if (!body.id || !body.data) return Response.json({ error: "id and data are required" }, { status: 400 });
    const entries = Object.entries(clean(entity, body.data));
    if (!entries.length) return Response.json({ error: "No fields to update" }, { status: 400 });
    const set = entries.map(([key]) => `${key} = ?`).join(", ");
    const db = await getD1();
    await db.prepare(`UPDATE ${configs[entity].table} SET ${set}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).bind(...entries.map(([, value]) => value), body.id).run();
    const row = await db.prepare(`SELECT * FROM ${configs[entity].table} WHERE id = ?`).bind(body.id).first<Record<string, unknown>>();
    return Response.json({ row: row ? normalize(row) : null });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : "Unexpected error" }, { status: 500 }); }
}

export async function DELETE(request: Request) {
  try {
    const entity = entityFrom(request);
    const id = new URL(request.url).searchParams.get("id");
    if (!entity || !id) return Response.json({ error: "entity and id are required" }, { status: 400 });
    const db = await getD1();
    await db.prepare(`DELETE FROM ${configs[entity].table} WHERE id = ?`).bind(id).run();
    return Response.json({ ok: true });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : "Unexpected error" }, { status: 500 }); }
}
