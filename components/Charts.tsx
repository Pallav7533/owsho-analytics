"use client";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line, LineChart, Pie, PieChart, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ChartSpec } from "@/lib/analytics";

const C = ["#0871bd", "#fba208", "#0d2149", "#12a594", "#8e4ec6", "#e5484d"];

export default function Chart({ title, type, data, keys = [] }: ChartSpec) {
  const tip = <Tooltip formatter={(v) => Number(v).toLocaleString("en-IN")} />;
  const axes = <><CartesianGrid vertical={false} stroke="#e2e8f0" /><XAxis dataKey="name" fontSize={11} /><YAxis fontSize={11} width={70} />{tip}</>;
  const chart =
    type === "area" ? <AreaChart data={data}>{axes}<Area dataKey="value" name="Value" stroke={C[0]} fill={C[0]} fillOpacity={0.2} /></AreaChart>
    : type === "line" ? <LineChart data={data}>{axes}<Line dataKey="value" name="Count" stroke={C[1]} strokeWidth={3} /></LineChart>
    : type === "donut" ? <PieChart>{tip}<Legend /><Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} label>{data.map((d, i) => <Cell key={d.name} fill={C[i % C.length]} />)}</Pie></PieChart>
    : type === "radar" ? <RadarChart data={data}><PolarGrid /><PolarAngleAxis dataKey="name" fontSize={11} />{tip}<Radar dataKey="value" name="Count" stroke={C[0]} fill={C[0]} fillOpacity={0.35} /></RadarChart>
    : type === "top" ? <BarChart data={data} layout="vertical"><XAxis type="number" fontSize={11} /><YAxis type="category" dataKey="name" width={80} fontSize={11} />{tip}<Bar dataKey="value" name="Value" fill={C[1]} /></BarChart>
    : type === "stack" ? <BarChart data={data}>{axes}<Legend />{keys.map((k, i) => <Bar key={k} dataKey={k} stackId="s" fill={C[i % C.length]} />)}</BarChart>
    : type === "pareto" || type === "target" ? (
      <ComposedChart data={data}>{axes}<Legend /><Bar dataKey="value" name="Actual value" fill={C[0]} />
        {type === "pareto" && <YAxis yAxisId="p" orientation="right" domain={[0, 100]} fontSize={11} />}
        <Line yAxisId={type === "pareto" ? "p" : 0} dataKey="extra" name={type === "pareto" ? "Cumulative %" : "Target"} stroke={C[1]} strokeWidth={3} />
      </ComposedChart>)
    : <BarChart data={data}>{axes}<Bar dataKey="value" name="Value">{data.map((d, i) => <Cell key={d.name} fill={C[i % C.length]} />)}</Bar></BarChart>;
  return (
    <section className="break-inside-avoid rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="mb-3 font-medium">{title}</h2>
      {data.length ? <ResponsiveContainer width="100%" height={260}>{chart}</ResponsiveContainer> : <p className="text-sm text-slate-500">No records for these filters.</p>}
    </section>
  );
}
