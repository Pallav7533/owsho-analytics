"use client";
import { useState } from "react";

type Row = Record<string, string | number>;

export default function DataTable({ rows, title, meta, kpis, total }: { rows: Row[]; title: string; meta: string; kpis: string[][]; total: number }) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("");
  const [page, setPage] = useState(0);
  const cols = Object.keys(rows[0] ?? {});
  const found = rows.filter((r) => Object.values(r).join(" ").toLowerCase().includes(q.toLowerCase()));
  if (sort) found.sort((a, b) => (typeof a[sort] === "number" ? Number(b[sort]) - Number(a[sort]) : String(a[sort]).localeCompare(String(b[sort]))));
  const pages = Math.max(1, Math.ceil(found.length / 25));
  const head = [[title], [meta], ["Sample data"], ...kpis.map((k) => [k[0], k[1]]), [], cols];

  function save(data: BlobPart, ext: string) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([data]));
    a.download = `owsho-${title.toLowerCase().replaceAll(" ", "-")}.${ext}`;
    a.click();
  }
  const csv = () => save("\ufeff" + [...head, ...found.map((r) => cols.map((c) => r[c]))].map((l) => l.map((v) => `"${v}"`).join(",")).join("\n"), "csv");
  async function excel() {
    const { default: ExcelJS } = await import("exceljs");
    const book = new ExcelJS.Workbook();
    const sheet = book.addWorksheet("Report");
    sheet.addRows([...head, ...found.map((r) => cols.map((c) => r[c]))]);
    sheet.getRow(1).font = { bold: true, size: 14 };
    sheet.getRow(head.length).font = { bold: true };
    sheet.columns.forEach((c) => (c.width = 18));
    save(await book.xlsx.writeBuffer(), "xlsx");
  }
  const btn = "rounded border border-slate-300 bg-white px-3 py-1";

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
      <div className="mb-3 flex flex-wrap items-center gap-2 print:hidden">
        <input aria-label="Search table" placeholder="Search" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} className={btn} />
        <button className={btn} onClick={excel}>Download Excel</button>
        <button className={btn} onClick={csv}>Download CSV</button>
        <button className={btn} onClick={() => window.print()}>Save as PDF</button>
        <button className={btn} disabled={!page} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {page + 1} of {pages}</span>
        <button className={btn} disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Next</button>
      </div>
      {total > rows.length && <p className="mb-2 text-slate-500">Table and file exports hold the latest {rows.length.toLocaleString("en-IN")} of {total.toLocaleString("en-IN")} records. KPIs and charts use all of them.</p>}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead><tr>{cols.map((c) => <th key={c} className="border-b p-2"><button onClick={() => setSort(c)}>{c}</button></th>)}</tr></thead>
          <tbody>{found.slice(page * 25, page * 25 + 25).map((r, i) => <tr key={i} className="border-b border-slate-100">{cols.map((c) => <td key={c} className="p-2">{r[c]}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}
