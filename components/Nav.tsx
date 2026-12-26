"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Nav({ items }: { items: { slug: string; title: string; group: string }[] }) {
  const path = usePathname();
  return (
    <nav className="mt-3 text-sm">
      {[...new Set(items.map((i) => i.group))].map((g) => (
        <details key={g} open className="mb-2">
          <summary className="cursor-pointer px-2 py-1 font-bold text-[#fba208]">{g}</summary>
          {items.filter((i) => i.group === g).map((i) => {
            const href = i.slug === "overview" ? "/dashboard" : `/dashboard/${i.slug}`;
            return <Link key={i.slug} href={href} className={`block rounded px-3 py-1.5 ${path === href ? "bg-[#0871bd]" : "hover:bg-white/10"}`}>{i.title}</Link>;
          })}
        </details>
      ))}
    </nav>
  );
}
