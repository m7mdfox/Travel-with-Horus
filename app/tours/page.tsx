import { ToursExplorer, type ExplorerState } from "@/components/tours-explorer";
import { getTours } from "@/lib/tours";
import { CATEGORY_META } from "@/lib/format";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  category?: string;
  duration?: string;
  date?: string;
  q?: string;
  sort?: string;
}>;

const validDurations = ["all", "short", "mid", "long"];
const validSorts = ["featured", "price-asc", "duration"];

export default async function ToursPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const tours = await getTours();

  const initial: ExplorerState = {
    category:
      params.category && params.category in CATEGORY_META ? params.category : "all",
    duration: params.duration && validDurations.includes(params.duration) ? params.duration : "all",
    date: params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date) ? params.date : "",
    q: typeof params.q === "string" ? params.q.slice(0, 80) : "",
    sort: params.sort && validSorts.includes(params.sort) ? params.sort : "featured",
  };

  return <ToursExplorer tours={tours} initial={initial} />;
}
