import { getD1 } from "../../../db/d1";
import { authError, ensureUsersTable, requireAppUser } from "../auth";

const configs = {
  teachers: { table: "teachers", fields: ["name", "specialty", "email", "phone", "legal_name", "tax_id", "bank_account", "fee", "paid_amount", "payment_status", "status"] },
  courses: { table: "courses", fields: ["name", "teacher_id", "duration_weeks", "start_date", "end_date", "capacity", "default_class_minutes", "location", "status", "program", "assignments"] },
  students: { table: "students", fields: ["name", "email", "phone", "passport", "instagram", "course_id", "status", "history_note"] },
  finance: { table: "finance_entries", fields: ["kind", "category", "amount", "date", "counterparty_type", "counterparty_id", "status", "note"] },
  events: { table: "calendar_events", fields: ["title", "course_id", "teacher_id", "start_at", "end_at", "location", "status", "sync_status"] },
  reminders: { table: "reminders", fields: ["title", "due_at", "repeat_rule", "linked_type", "linked_id", "status", "priority"] },
  checklistItems: { table: "checklist_items", fields: ["course_id", "phase", "phase_order", "position", "title", "description", "owner", "due_date", "status", "required", "automation"] },
  users: { table: "app_users", fields: ["email", "name", "role", "status"] },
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
  const cleaned = Object.fromEntries(Object.entries(data).map(([key, value]) => [snake(key), value]).filter(([key]) => allowed.has(key)));
  if (entity === "checklistItems" && typeof cleaned.phase === "string") cleaned.phase_order = ["setup", "launch", "delivery", "feedback", "closure"].indexOf(cleaned.phase) + 1;
  return cleaned;
}

function shiftedDate(startDate: string, days: number) {
  if (!startDate) return "";
  const date = new Date(`${startDate}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function checklistTemplate(courseId: string, durationWeeks: number, startDate = "") {
  const base = [
    ["setup", 1, "Վարպետը հաստատված է", "Անձնական, իրավաբանական և վճարման տվյալները լրացված են", "Դավիթ"],
    ["setup", 1, "Ծրագիրը վերջնական է", "Թեմաները, դասերի քանակը և արդյունքը համաձայնեցված են", "Դավիթ + վարպետ"],
    ["setup", 1, "Օրերը, ժամերը և վայրը հաստատված են", "Դասացուցակը պատրաստ է Calendar տեղափոխելու համար", "Դավիթ"],
    ["setup", 1, "Գինը, տեղերը և հոնորարը հաստատված են", "Ուսման գինը, խմբի սահմանը և վճարման փուլերը ֆիքսված են", "Դավիթ"],
    ["launch", 2, "Գրանցման էջը պատրաստ է", "Նկարագրությունը, ծրագիրը, գինը և գրանցման ձևը հրապարակված են", "Թիմ"],
    ["launch", 2, "Գովազդը և հաղորդակցությունը մեկնարկել են", "Վիզուալները, տեքստերը և արշավի ժամկետները հաստատված են", "Մարքեթինգ"],
    ["launch", 2, "Խումբը և վճարումները ստուգված են", "Գրանցվածների տվյալները և վճարման վիճակը ճշտված են", "Ադմին"],
    ["delivery", 3, "Բոլոր դասերը Calendar-ում են", "Յուրաքանչյուր դաս ունի թեմա, ժամ, վայր և տևողություն", "Ադմին"],
    ["delivery", 3, "Նյութերն ու առաջադրանքները պատրաստ են", "Դասերի նյութերը և նախապես պլանավորված առաջադրանքները կցված են", "Վարպետ"],
    ["delivery", 3, "Մասնակցությունը գրանցվում է", "Յուրաքանչյուր դասից հետո նշվում են ներկաները և փոփոխությունները", "Ադմին"],
    ["closure", 5, "Վարպետի վերջնական վճարումը կատարված է", "Հոնորարի մնացորդը փակված և գրանցված է Finance-ում", "Դավիթ"],
    ["closure", 5, "Ուսանողների վճարումները փակված են", "Պարտքերը և չեկերը ստուգված են", "Ադմին"],
    ["closure", 5, "Արդյունքները հավաքված և դասընթացը փակված է", "Աշխատանքները, վկայականները և ֆինանսական ամփոփումը պատրաստ են", "Թիմ"],
  ] as const;
  const feedbackCount = durationWeeks <= 6 ? 1 : durationWeeks <= 12 ? 2 : 3;
  const feedback = Array.from({ length: feedbackCount }, (_, index) => [
    "feedback", 4,
    feedbackCount === 1 ? "Վերջնական feedback-ը հավաքված է" : index === feedbackCount - 1 ? "Վերջնական feedback-ը հավաքված է" : `Միջանկյալ feedback ${index + 1}-ը հավաքված է`,
    "Հարցաթերթը ուղարկված է, արդյունքները դիտարկված են, խնդիրների համար task կա",
    "Ադմին",
  ] as const);
  const deliveryEnd = Math.max(durationWeeks * 7, 7);
  const offsets = [-42, -39, -35, -35, -30, -28, -14, -7, -3, 0, deliveryEnd + 1, deliveryEnd + 2, deliveryEnd + 4];
  return [...base, ...feedback].map((item, index) => {
    const offset = item[0] === "feedback" ? (index === base.length + feedback.length - 1 ? deliveryEnd : Math.round(deliveryEnd * ((index - base.length + 1) / feedback.length))) : offsets[index];
    return { courseId, phase: item[0], phaseOrder: item[1], position: index + 1, title: item[2], description: item[3], owner: item[4], dueDate: shiftedDate(startDate, offset), status: "open", required: 1, automation: "" };
  });
}

async function ensureChecklistTable(db: Awaited<ReturnType<typeof getD1>>) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS checklist_items (
    id text PRIMARY KEY NOT NULL,
    course_id text NOT NULL,
    phase text DEFAULT 'setup' NOT NULL,
    phase_order integer DEFAULT 1 NOT NULL,
    position integer DEFAULT 1 NOT NULL,
    title text NOT NULL,
    description text DEFAULT '' NOT NULL,
    owner text DEFAULT '' NOT NULL,
    due_date text DEFAULT '' NOT NULL,
    status text DEFAULT 'open' NOT NULL,
    required integer DEFAULT 1 NOT NULL,
    automation text DEFAULT '' NOT NULL,
    created_at text DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at text DEFAULT CURRENT_TIMESTAMP NOT NULL
  )`).run();
}

async function ensureCourseChecklists(db: Awaited<ReturnType<typeof getD1>>) {
  const courses = await db.prepare("SELECT id, duration_weeks, start_date FROM courses").all<{ id: string; duration_weeks: number; start_date: string }>();
  const existing = await db.prepare("SELECT DISTINCT course_id FROM checklist_items").all<{ course_id: string }>();
  const existingIds = new Set((existing.results ?? []).map((row) => row.course_id));
  for (const course of courses.results ?? []) {
    const items = checklistTemplate(course.id, Number(course.duration_weeks), course.start_date);
    if (!existingIds.has(course.id)) {
      await db.batch(items.map((item) => db.prepare("INSERT INTO checklist_items (id, course_id, phase, phase_order, position, title, description, owner, due_date, status, required, automation) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(crypto.randomUUID(), item.courseId, item.phase, item.phaseOrder, item.position, item.title, item.description, item.owner, item.dueDate, item.status, item.required, item.automation)));
    }
  }
}

async function removeDemoOperationalData(db: Awaited<ReturnType<typeof getD1>>) {
  await db.batch([
    db.prepare("DELETE FROM students WHERE id IN ('s1','s2','s3','s4','s5','s6')"),
    db.prepare("DELETE FROM finance_entries WHERE id IN ('f1','f2','f3','f4','f5','f6')"),
  ]);
}

async function ensureCleanStart(db: Awaited<ReturnType<typeof getD1>>) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS app_meta (
    key text PRIMARY KEY NOT NULL,
    value text DEFAULT '' NOT NULL,
    updated_at text DEFAULT CURRENT_TIMESTAMP NOT NULL
  )`).run();
  const claim = await db.prepare("INSERT OR IGNORE INTO app_meta (key, value) VALUES ('clean_start_v1', 'running')").run();
  if (Number(claim.meta.changes ?? 0) !== 1) return;
  await ensureChecklistTable(db);
  await ensureActivityTable(db);
  await db.prepare(`CREATE TABLE IF NOT EXISTS task_files (
    id text PRIMARY KEY NOT NULL, task_id text NOT NULL, object_key text NOT NULL,
    filename text NOT NULL, content_type text DEFAULT '' NOT NULL, size integer DEFAULT 0 NOT NULL,
    uploaded_by text NOT NULL, created_at text DEFAULT CURRENT_TIMESTAMP NOT NULL
  )`).run();
  await db.batch([
    db.prepare("DELETE FROM task_files"),
    db.prepare("DELETE FROM task_activity"),
    db.prepare("DELETE FROM checklist_items"),
    db.prepare("DELETE FROM reminders"),
    db.prepare("DELETE FROM calendar_events"),
    db.prepare("DELETE FROM finance_entries"),
    db.prepare("DELETE FROM students"),
    db.prepare("DELETE FROM courses"),
    db.prepare("DELETE FROM teachers"),
  ]);
  await db.prepare("UPDATE app_meta SET value = 'done', updated_at = CURRENT_TIMESTAMP WHERE key = 'clean_start_v1'").run();
}

export async function GET(request: Request) {
  try {
    const entity = entityFrom(request);
    if (!entity) return Response.json({ error: "Invalid entity" }, { status: 400 });
    await ensureCleanStart(await getD1());
    const { db } = await requireAppUser(request);
    if (entity === "users") await ensureUsersTable();
    if (entity === "students" || entity === "finance") await removeDemoOperationalData(db);
    if (entity === "checklistItems") {
      await ensureChecklistTable(db);
      await ensureCourseChecklists(db);
    }
    const order = entity === "checklistItems" ? "phase_order ASC, position ASC" : "created_at DESC";
    const result = await db.prepare(`SELECT * FROM ${configs[entity].table} ORDER BY ${order}`).all<Record<string, unknown>>();
    return Response.json({ rows: (result.results ?? []).map(normalize) });
  } catch (error) { return authError(error); }
}

export async function POST(request: Request) {
  try {
    const entity = entityFrom(request);
    if (!entity) return Response.json({ error: "Invalid entity" }, { status: 400 });
    const data = clean(entity, await request.json() as Record<string, unknown>);
    const id = crypto.randomUUID();
    const columns = ["id", ...Object.keys(data)];
    const values = [id, ...Object.values(data)];
    const { db, email } = await requireAppUser(request);
    if (entity === "users") await ensureUsersTable();
    if (entity === "courses" || entity === "checklistItems") await ensureChecklistTable(db);
    await db.prepare(`INSERT INTO ${configs[entity].table} (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`).bind(...values).run();
    if (entity === "checklistItems") {
      await ensureActivityTable(db);
      await db.prepare("INSERT INTO task_activity (id, task_id, action, actor_email, details) VALUES (?, ?, 'created', ?, ?)").bind(crypto.randomUUID(), id, email, String(data.title ?? "")).run();
    }
    const row = await db.prepare(`SELECT * FROM ${configs[entity].table} WHERE id = ?`).bind(id).first<Record<string, unknown>>();
    if (entity === "courses") {
      const weeks = Number((data as Record<string, unknown>).duration_weeks ?? 6);
      const items = checklistTemplate(id, weeks, String((data as Record<string, unknown>).start_date ?? ""));
      await db.batch(items.map((item) => db.prepare("INSERT INTO checklist_items (id, course_id, phase, phase_order, position, title, description, owner, due_date, status, required, automation) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(crypto.randomUUID(), item.courseId, item.phase, item.phaseOrder, item.position, item.title, item.description, item.owner, item.dueDate, item.status, item.required, item.automation)));
    }
    return Response.json({ row: row ? normalize(row) : null }, { status: 201 });
  } catch (error) { return authError(error); }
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
    const { db, email } = await requireAppUser(request);
    if (entity === "users") await ensureUsersTable();
    if (entity === "checklistItems") await ensureChecklistTable(db);
    await db.prepare(`UPDATE ${configs[entity].table} SET ${set}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).bind(...entries.map(([, value]) => value), body.id).run();
    if (entity === "checklistItems") {
      await ensureActivityTable(db);
      await db.prepare("INSERT INTO task_activity (id, task_id, action, actor_email, details) VALUES (?, ?, 'updated', ?, ?)").bind(crypto.randomUUID(), body.id, email, JSON.stringify(body.data)).run();
    }
    const row = await db.prepare(`SELECT * FROM ${configs[entity].table} WHERE id = ?`).bind(body.id).first<Record<string, unknown>>();
    if (entity === "reminders" && body.data.status === "done" && row && row.repeat_rule !== "once") {
      const next = new Date(String(row.due_at));
      if (row.repeat_rule === "daily") next.setDate(next.getDate() + 1);
      if (row.repeat_rule === "weekly") next.setDate(next.getDate() + 7);
      if (row.repeat_rule === "monthly") next.setMonth(next.getMonth() + 1);
      await db.prepare("INSERT INTO reminders (id, title, due_at, repeat_rule, linked_type, linked_id, status, priority) VALUES (?, ?, ?, ?, ?, ?, 'open', ?)").bind(crypto.randomUUID(), row.title, next.toISOString().slice(0, 16), row.repeat_rule, row.linked_type, row.linked_id, row.priority).run();
    }
    return Response.json({ row: row ? normalize(row) : null });
  } catch (error) { return authError(error); }
}

export async function DELETE(request: Request) {
  try {
    const entity = entityFrom(request);
    const id = new URL(request.url).searchParams.get("id");
    if (!entity || !id) return Response.json({ error: "entity and id are required" }, { status: 400 });
    const { db, email } = await requireAppUser(request);
    if (entity === "users") await ensureUsersTable();
    if (entity === "courses" || entity === "checklistItems") await ensureChecklistTable(db);
    if (entity === "courses") await db.prepare("DELETE FROM checklist_items WHERE course_id = ?").bind(id).run();
    if (entity === "users" && String((await db.prepare("SELECT email FROM app_users WHERE id = ?").bind(id).first<{ email: string }>())?.email ?? "").toLowerCase() === "pedanyandavid@gmail.com") return Response.json({ error: "Owner cannot be removed" }, { status: 400 });
    await db.prepare(`DELETE FROM ${configs[entity].table} WHERE id = ?`).bind(id).run();
    if (entity === "checklistItems") { await ensureActivityTable(db); await db.prepare("INSERT INTO task_activity (id, task_id, action, actor_email, details) VALUES (?, ?, 'deleted', ?, '')").bind(crypto.randomUUID(), id, email).run(); }
    return Response.json({ ok: true });
  } catch (error) { return authError(error); }
}

async function ensureActivityTable(db: Awaited<ReturnType<typeof getD1>>) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS task_activity (
    id text PRIMARY KEY NOT NULL, task_id text NOT NULL, action text NOT NULL,
    actor_email text NOT NULL, details text DEFAULT '' NOT NULL,
    created_at text DEFAULT CURRENT_TIMESTAMP NOT NULL
  )`).run();
}
