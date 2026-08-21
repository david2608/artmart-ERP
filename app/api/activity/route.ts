import { authError, requireAppUser } from "../auth";

export async function GET(request: Request) {
  try {
    const { db } = await requireAppUser(request);
    await db.prepare(`CREATE TABLE IF NOT EXISTS task_activity (
      id text PRIMARY KEY NOT NULL, task_id text NOT NULL, action text NOT NULL,
      actor_email text NOT NULL, details text DEFAULT '' NOT NULL,
      created_at text DEFAULT CURRENT_TIMESTAMP NOT NULL
    )`).run();
    const taskId = new URL(request.url).searchParams.get("taskId") ?? "";
    const result = await db.prepare("SELECT * FROM task_activity WHERE task_id = ? ORDER BY created_at DESC LIMIT 50").bind(taskId).all();
    return Response.json({ rows: result.results ?? [] });
  } catch (error) { return authError(error); }
}
