import { db } from "./supabase";
import type { Data } from "./demo";

export async function load(): Promise<Data> {
  const client = await db();
  const [main, more] = await Promise.all([client.rpc("dashboard_data"), client.rpc("extras")]);
  if (main.error) throw new Error(main.error.message);
  return { ...(main.data as Data), customers: more.data?.customers ?? {}, items: more.data?.items ?? [] };
}
