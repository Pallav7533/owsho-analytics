import Board from "@/components/Board";
import type { Query } from "@/lib/analytics";
export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  return <Board slug="overview" query={await searchParams} />;
}
