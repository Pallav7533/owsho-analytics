import type { Data } from "./demo";

export type Row = Record<string, string | number>;
type Set_ = "orders" | "items" | "sellers" | "products" | "bookings" | "customers";
type Spec = { slug: string; title: string; group: string; set: Set_; dims: [string, string, string]; all?: boolean; only?: (r: Row) => boolean; target?: boolean };
const S = (group: string, slug: string, title: string, set: Set_, dims: string, extra: Partial<Spec> = {}): Spec =>
  ({ group, slug, title, set, dims: dims.split(",") as Spec["dims"], ...extra });

export const BOARDS: Spec[] = [
  S("Management", "overview", "Executive overview", "orders", "Category,Status,City"),
  S("Management", "performance", "Business performance", "orders", "Type,Category,Seller", { target: true }),
  S("Management", "scorecard", "KPI scorecard", "orders", "Status,Payment,City", { target: true }),
  S("Management", "cities", "City analysis", "orders", "City,Category,Seller"),
  S("Sales", "sales", "Sales analytics", "orders", "Category,Method,Seller"),
  S("Sales", "orders", "Order management", "orders", "Status,Type,City", { all: true }),
  S("Sales", "products", "Product performance", "items", "Category,City,SKU"),
  S("Sales", "ecommerce", "E-commerce", "orders", "Category,Status,Seller", { only: (r) => r.Type === "E-commerce" }),
  S("Sales", "quick", "Quick commerce", "orders", "City,Speed,Seller", { only: (r) => r.Type === "Quick" }),
  S("Sales", "cancellations", "Cancellations", "orders", "Category,Method,Seller", { all: true, only: (r) => r.Status === "Cancelled" }),
  S("Finance", "payments", "Payment analytics", "orders", "Method,Payment,City", { all: true }),
  S("Finance", "digital", "Digital payments", "orders", "Method,Payment,Seller", { all: true, only: (r) => r.Method !== "COD" }),
  S("Finance", "cod", "Cash on delivery", "orders", "City,Payment,Seller", { all: true, only: (r) => r.Method === "COD" }),
  S("Finance", "refunds", "Refunds", "orders", "Category,Method,Seller", { all: true, only: (r) => r.Payment === "Refunded" }),
  S("Finance", "subscriptions", "Subscription revenue", "sellers", "Plan,City,Seller"),
  S("Operations", "delivery", "Delivery performance", "orders", "City,Speed,Seller", { only: (r) => r.Status === "Delivered" }),
  S("Operations", "tat", "Delivery time", "orders", "Type,Speed,City", { only: (r) => r.Status === "Delivered" }),
  S("Operations", "control", "Control tower", "orders", "Status,City,Seller", { all: true, only: (r) => r.Status !== "Delivered" || r.Speed === "Delayed" }),
  S("Sellers", "sellers", "Seller performance", "sellers", "City,Activity,Seller"),
  S("Sellers", "plans", "Seller plans", "sellers", "Plan,Activity,City"),
  S("Inventory", "inventory", "Inventory", "products", "Category,Stock status,Seller"),
  S("Inventory", "reorder", "Low stock and reorder", "products", "Category,Stock status,Seller", { only: (r) => r["Stock status"] !== "Healthy" }),
  S("Customers", "customers", "Customer analytics", "customers", "City,Segment,Customer"),
  S("Customers", "retention", "Repeat customers", "customers", "Segment,City,Customer", { only: (r) => r.Segment === "Repeat" }),
  S("Services", "services", "Service bookings", "bookings", "Service,Status,City"),
  S("Services", "providers", "Service providers", "bookings", "Service,Status,Provider"),
  S("Services", "demand", "Service demand", "bookings", "City,Service,Provider"),
];

function rows(d: Data, set: Set_, inRange: (x: string) => boolean): Row[] {
  const plan = new Map(d.sellers.map((s) => [s.id, "₹" + s.plan]));
  const orders: Row[] = d.orders.filter((o) => inRange(o.date)).map((o) => ({
    Order: o.id, Date: o.date, Seller: o.sellerId, City: o.city, Category: o.category, Status: o.status, Type: o.type, Method: o.method, Payment: o.payment,
    Plan: plan.get(o.sellerId) ?? "", Speed: o.status !== "Delivered" ? "Not delivered" : o.minutes <= (o.type === "Quick" ? 30 : 4320) ? "On time" : "Delayed",
    Minutes: o.minutes, Amount: o.value,
  }));
  if (set === "orders") return orders;
  if (set === "items") {
    const byId = new Map(orders.filter((o) => o.Status === "Delivered").map((o) => [o.Order, o]));
    return d.items.flatMap(([id, sku, qty, amount]) => {
      const o = byId.get(id);
      return o ? [{ Order: id, Date: o.Date, SKU: sku, City: o.City, Category: o.Category, Units: qty, Amount: amount }] : [];
    });
  }
  if (set === "sellers") {
    const stats = new Map<string | number, number[]>();
    for (const o of orders) {
      const s = stats.get(o.Seller) ?? [0, 0];
      s[0]++;
      if (o.Status === "Delivered") s[1] += Number(o.Amount);
      stats.set(o.Seller, s);
    }
    return d.sellers.map((s) => ({ Seller: s.id, Date: s.joined, City: s.city, Plan: "₹" + s.plan, Activity: stats.has(s.id) ? "Active" : "Inactive", Orders: stats.get(s.id)?.[0] ?? 0, GMV: stats.get(s.id)?.[1] ?? 0, Amount: s.plan }))
      .filter((r) => inRange(r.Date));
  }
  if (set === "products") return d.products.map((p) => ({ SKU: p.id, Seller: p.sellerId, City: p.city, Category: p.category, Stock: p.stock, "Reorder level": p.reorder, "Stock status": !p.stock ? "Out of stock" : p.stock <= p.reorder ? "Low" : "Healthy", Amount: p.stock * p.price }));
  if (set === "bookings") return d.bookings.filter((b) => inRange(b.date)).map((b) => ({ Booking: b.id, Date: b.date, City: b.city, Service: b.service, Provider: b.provider, Status: b.status, Amount: b.value }));
  const map = new Map<string, Row>();
  for (const o of orders) {
    const id = d.customers[String(o.Order)];
    if (!id) continue;
    const c = map.get(id) ?? { Customer: id, Date: o.Date, City: o.City, Segment: "One-time", Orders: 0, Amount: 0 };
    c.Orders = Number(c.Orders) + 1;
    if (o.Status === "Delivered") c.Amount = Number(c.Amount) + Number(o.Amount);
    if (Number(c.Orders) > 1) c.Segment = "Repeat";
    if (o.Date > c.Date) c.Date = o.Date;
    map.set(id, c);
  }
  return [...map.values()];
}

export type Point = { name: string; value: number; extra?: number; [k: string]: string | number | undefined };
export type ChartSpec = { title: string; type: "area" | "line" | "bar" | "donut" | "stack" | "top" | "pareto" | "radar" | "target"; data: Point[]; keys?: string[] };
export type Query = Record<string, string | undefined>;

function group(list: Row[], key: (r: Row) => string, val: (r: Row) => number): Point[] {
  const m = new Map<string, number>();
  for (const r of list) m.set(key(r), (m.get(key(r)) ?? 0) + val(r));
  return [...m].map(([name, value]) => ({ name, value }));
}
const sum = (l: Row[], f: (r: Row) => number) => l.reduce((t, r) => t + f(r), 0);
const fmt = (v: number) => Math.round(v).toLocaleString("en-IN");
const pct = (a: number, b: number) => (b ? (100 * a) / b : 0).toFixed(1) + "%";

export function board(d: Data, slug: string, q: Query, today: string) {
  const spec = BOARDS.find((b) => b.slug === slug);
  if (!spec) return null;
  const from = q.from || "2025-01-01", to = q.to || today;
  const dated = spec.set !== "products";
  const get = (a: string, b: string) => rows(d, spec.set, (x) => x >= a && x <= b).filter((r) => (!spec.only || spec.only(r)) && (!q.city || r.City === q.city));
  let list = get(from, to);
  const filters = [...new Set(["City", spec.dims[0], spec.dims[1]])].map((name) => ({
    name, param: name === "City" ? "city" : name, options: [...new Set(get(from, to).map((r) => String(r[name])))].sort(),
  }));
  for (const f of filters) if (q[f.param]) list = list.filter((r) => String(r[f.name]) === q[f.param]);

  // Money counts delivered orders only, unless the board is about other order states
  const money = (r: Row) => (spec.set === "orders" && !spec.all && r.Status !== "Delivered" ? 0 : Number(r.Amount));
  const total = sum(list, money);
  const paid = list.filter((r) => money(r) > 0).length;
  const unit = { orders: "Orders", items: "Order lines", sellers: "Sellers", products: "SKUs", bookings: "Bookings", customers: "Customers" }[spec.set];
  const moneyName = spec.set === "sellers" ? "Subscription revenue" : spec.set === "products" ? "Stock value" : spec.set === "orders" && !spec.all ? "GMV" : "Value";
  const kpis: [string, string, string?][] = [[unit, fmt(list.length)], [moneyName, "₹" + fmt(total)], ["Average value", "₹" + fmt(paid ? total / paid : 0)]];
  if (dated && q.from) {
    const day = 86400000, start = Date.parse(from), span = Date.parse(to) - start + day;
    const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
    let prev = get(iso(start - span), iso(start - day));
    for (const f of filters) if (q[f.param]) prev = prev.filter((r) => String(r[f.name]) === q[f.param]);
    const before = sum(prev, money);
    kpis.push(["Growth", before ? pct(total - before, before) : "No earlier data", "Against the previous period"]);
  }
  const share = (label: string, col: string, v: string) => kpis.push([label, pct(list.filter((r) => r[col] === v).length, list.length)]);
  if (spec.set === "orders") {
    share("Delivered", "Status", "Delivered"); share("Cancelled", "Status", "Cancelled"); share("Payment success", "Payment", "Success"); share("Delayed", "Speed", "Delayed");
    kpis.push(["Active sellers", fmt(new Set(list.map((r) => r.Seller)).size)]);
  }
  if (spec.set === "sellers") share("Active", "Activity", "Active");
  if (spec.set === "customers") share("Repeat rate", "Segment", "Repeat");
  if (spec.set === "bookings") { share("Completed", "Status", "Completed"); share("Cancelled", "Status", "Cancelled"); }
  if (spec.set === "products") { share("Low stock", "Stock status", "Low"); share("Out of stock", "Stock status", "Out of stock"); }

  const [a, b, c] = spec.dims;
  const top = group(list, (r) => String(r[c]), money).sort((x, y) => y.value - x.value).slice(0, 12);
  let run = 0;
  const pareto = top.map((p) => ({ ...p, extra: Math.round((100 * (run += p.value)) / (sum(list, money) || 1)) }));
  const charts: ChartSpec[] = [
    { title: `${moneyName} by ${a.toLowerCase()} (₹)`, type: "bar", data: group(list, (r) => String(r[a]), money) },
    { title: `${unit} by ${b.toLowerCase()}`, type: "donut", data: group(list, (r) => String(r[b]), () => 1) },
    { title: `${unit} spread by ${a.toLowerCase()}`, type: "radar", data: group(list, (r) => String(r[a]), () => 1) },
    { title: `Top ${c.toLowerCase()} by value (₹)`, type: "top", data: top },
    { title: "Pareto: value and cumulative share %", type: "pareto", data: pareto },
  ];
  if (dated) {
    const month = (r: Row) => String(r.Date).slice(0, 7);
    const byName = (x: Point, y: Point) => x.name.localeCompare(y.name);
    const values = group(list, month, money).sort(byName);
    const keys = [...new Set(list.map((r) => String(r[b])))].slice(0, 6);
    const stack = group(list, month, () => 1).sort(byName).map((p) => ({ ...p, ...Object.fromEntries(keys.map((k) => [k, list.filter((r) => month(r) === p.name && String(r[b]) === k).length])) }));
    charts.unshift({ title: `Monthly ${moneyName.toLowerCase()} trend (₹)`, type: "area", data: values }, { title: `Monthly ${unit.toLowerCase()}`, type: "line", data: group(list, month, () => 1).sort(byName) });
    charts.push({ title: `Monthly ${unit.toLowerCase()} split by ${b.toLowerCase()}`, type: "stack", data: stack, keys });
    if (spec.target) charts.push({ title: "Actual against target (previous month + 10%)", type: "target", data: values.map((p, i) => ({ ...p, extra: i ? Math.round(values[i - 1].value * 1.1) : p.value })) });
  }
  return { spec, kpis, charts, filters, from, to, dated, total: list.length, rows: [...list].sort((x, y) => String(y.Date ?? "").localeCompare(String(x.Date ?? ""))).slice(0, 3000) };
}
