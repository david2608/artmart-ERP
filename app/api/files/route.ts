import { authError, requireAppUser } from "../auth";

async function getBucket() {
  const { env } = await import("cloudflare:workers");
  return env.BUCKET;
}

async function ensureFilesTable(db: D1Database) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS task_files (
    id text PRIMARY KEY NOT NULL, task_id text NOT NULL, object_key text NOT NULL,
    filename text NOT NULL, content_type text DEFAULT '' NOT NULL, size integer DEFAULT 0 NOT NULL,
    uploaded_by text NOT NULL, created_at text DEFAULT CURRENT_TIMESTAMP NOT NULL
  )`).run();
}

export async function GET(request: Request) {
  try {
    const { db } = await requireAppUser(request);
    const url = new URL(request.url);
    const key = url.searchParams.get("key");
    if (key) {
      const object = await (await getBucket()).get(key);
      if (!object) return new Response("Not found", { status: 404 });
      return new Response(object.body, { headers: { "Content-Type": object.httpMetadata?.contentType ?? "application/octet-stream", "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(String(object.customMetadata?.filename ?? "file"))}` } });
    }
    await ensureFilesTable(db);
    const taskId = url.searchParams.get("taskId");
    const result = await db.prepare("SELECT * FROM task_files WHERE task_id = ? ORDER BY created_at DESC").bind(taskId ?? "").all();
    return Response.json({ rows: result.results ?? [] });
  } catch (error) { return authError(error); }
}

export async function POST(request: Request) {
  try {
    const { db, email } = await requireAppUser(request);
    await ensureFilesTable(db);
    const form = await request.formData();
    const file = form.get("file");
    const taskId = String(form.get("taskId") ?? "");
    if (!(file instanceof File) || !taskId) return Response.json({ error: "File and task are required" }, { status: 400 });
    if (file.size > 10 * 1024 * 1024) return Response.json({ error: "File is larger than 10 MB" }, { status: 413 });
    const key = `tasks/${taskId}/${crypto.randomUUID()}`;
    await (await getBucket()).put(key, file.stream(), { httpMetadata: { contentType: file.type }, customMetadata: { filename: file.name } });
    const id = crypto.randomUUID();
    await db.prepare("INSERT INTO task_files (id, task_id, object_key, filename, content_type, size, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(id, taskId, key, file.name, file.type, file.size, email).run();
    return Response.json({ row: { id, taskId, objectKey: key, filename: file.name, contentType: file.type, size: file.size, uploadedBy: email } }, { status: 201 });
  } catch (error) { return authError(error); }
}
