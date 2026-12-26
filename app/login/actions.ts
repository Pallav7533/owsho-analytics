"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/supabase";

export async function login(form: FormData) {
  const { error } = await (await db()).auth.signInWithPassword({ email: String(form.get("email")), password: String(form.get("password")) });
  redirect(error ? "/login?error=1" : "/dashboard");
}
export async function logout() {
  await (await db()).auth.signOut();
  redirect("/login");
}
export async function simulate() {
  const { error } = await (await db()).rpc("add_demo_orders", { n: 10 });
  if (error) return error.message;
  revalidatePath("/dashboard", "layout");
  return "10 orders added";
}
