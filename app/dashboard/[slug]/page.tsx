import Board from "@/components/Board";
import type { Query } from "@/lib/analytics";
export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Query> }) {
  return <Board slug={(await params).slug} query={await searchParams} />;
}
