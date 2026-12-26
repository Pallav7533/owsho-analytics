import Live from "@/components/Live";
import Nav from "@/components/Nav";
import { BOARDS } from "@/lib/analytics";
import { logout } from "../login/actions";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="md:flex">
      <aside className="bg-[#0d2149] p-4 text-white md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:overflow-y-auto print:hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/analytics/logo-white.png" alt="Owsho Marketplace" className="mx-auto h-24" />
        <p className="mt-2 text-center text-xs">Analytics and MIS</p>
        <Nav items={BOARDS.map(({ slug, title, group }) => ({ slug, title, group }))} />
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-4 border-[#0871bd] bg-white px-4 py-2 text-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/analytics/logo-color.png" alt="Owsho Marketplace" className="h-10" />
          <div className="flex flex-wrap items-center gap-4 print:hidden"><Live /><form action={logout}><button className="underline">Log out</button></form></div>
        </header>
        <main className="space-y-4 p-4">{children}</main>
        <footer className="px-4 pb-4 text-xs text-slate-500">Figures are sample data for presentation.</footer>
      </div>
    </div>
  );
}
