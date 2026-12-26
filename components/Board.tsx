import { notFound } from "next/navigation";
import Link from "next/link";
import { board, type Query } from "@/lib/analytics";
import { today } from "@/lib/demo";
import { load } from "@/lib/data";
import Chart from "./Charts";
import DataTable from "./DataTable";

export default async function Board({ slug, query }: { slug: string; query: Query }) {
  const now = today();
  const v = board(await load(), slug, query, now);
  if (!v) notFound();
  const path = slug === "overview" ? "/dashboard" : `/dashboard/${slug}`;
  const ago = (n: number) => new Date(Date.parse(now) - n * 86400000).toISOString().slice(0, 10);
  const box = "mt-1 block rounded border border-slate-300 bg-white px-2 py-1";
  const updated = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
  const meta = `Period ${v.from} to ${v.to}. Generated ${updated}. ${v.filters.filter((f) => query[f.param]).map((f) => `${f.name}: ${query[f.param]}`).join(", ")}`;
  return (
    <>
      <div><h1 className="text-2xl font-bold text-[#0d2149]">{v.spec.title}</h1><p className="text-sm text-slate-600">{meta}</p></div>
      {v.dated && <div className="flex flex-wrap gap-2 text-sm print:hidden">
        {([["Daily", 0], ["Weekly", 6], ["Monthly", 29], ["Quarterly", 89], ["Yearly", 364]] as const).map(([label, n]) =>
          <Link key={label} href={{ pathname: path, query: { ...query, from: ago(n), to: now } }} className="rounded-full border border-[#0871bd] px-3 py-1 text-[#0871bd]">{label}</Link>)}
        <Link href={path} className="px-3 py-1 underline">Clear filters</Link>
      </div>}
      <form key={JSON.stringify(query) + slug} action={"/analytics" + path} className="flex flex-wrap items-end gap-3 text-sm print:hidden">
        {v.dated && <><label>From<input type="date" name="from" defaultValue={query.from} className={box} /></label><label>To<input type="date" name="to" defaultValue={query.to} className={box} /></label></>}
        {v.filters.map((f) => <label key={f.name}>{f.name}<select name={f.param} defaultValue={query[f.param] ?? ""} className={box}><option value="">All</option>{f.options.map((o) => <option key={o}>{o}</option>)}</select></label>)}
        <button className="rounded bg-[#0871bd] px-4 py-1.5 text-white">Apply filters</button>
      </form>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {v.kpis.map(([label, value, note]) => <div key={label} className="rounded-xl border border-slate-200 border-t-4 border-t-[#fba208] bg-white p-4"><dt className="text-sm text-slate-600">{label}</dt><dd className="text-2xl font-bold tabular-nums text-[#0d2149]">{value}</dd>{note && <dd className="text-xs text-slate-500">{note}</dd>}</div>)}
      </dl>
      <div className="grid gap-4 xl:grid-cols-2">{v.charts.map((c) => <Chart key={c.title} {...c} />)}</div>
      <DataTable key={meta} rows={v.rows} total={v.total} title={v.spec.title} meta={meta} kpis={v.kpis.map((k) => [k[0], k[1]])} />
    </>
  );
}
