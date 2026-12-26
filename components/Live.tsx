"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { simulate } from "@/app/login/actions";

export default function Live() {
  const router = useRouter();
  const [auto, setAuto] = useState(true);
  const [feed, setFeed] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, start] = useTransition();
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => router.refresh(), 60000);
    return () => clearInterval(t);
  }, [auto, router]);
  useEffect(() => {
    if (!feed) return;
    const t = setInterval(() => start(async () => setMsg(await simulate())), 60000);
    return () => clearInterval(t);
  }, [feed]);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-1"><input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> Auto refresh</label>
      <label className="flex items-center gap-1"><input type="checkbox" checked={feed} onChange={(e) => setFeed(e.target.checked)} /> Live orders every minute</label>
      <button disabled={busy} onClick={() => start(async () => setMsg(await simulate()))} className="rounded bg-[#1d4ed8] px-3 py-1 text-white disabled:opacity-50">{busy ? "Adding orders" : "Add 10 orders"}</button>
      <span role="status">{msg}</span>
    </div>
  );
}
