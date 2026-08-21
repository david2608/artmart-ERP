import { authError, requireAppUser } from "../auth";

export async function GET(request: Request) {
  try {
    const { user } = await requireAppUser(request);
    return Response.json({ user });
  } catch (error) { return authError(error); }
}
