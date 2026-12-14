import { ToursExplorer, type ExplorerState } from "@/components/tours-explorer";
import { getTours } from "@/lib/tours";
import { categoryOptions } from "@/lib/format";
import { isTourDuration } from "@/lib/tour-duration";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  category?: string;
  duration?: string;
  date?: string;
  q?: string;
  sort?: string;
}>;

const validSorts = ["featured", "price-asc", "duration"];

export default async function ToursPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const tours = await getTours();

  const initial: ExplorerState = {
    category:
      params.category && categoryOptions(tours).some(({ slug }) => slug === params.category) ? params.category : "all",
    duration: params.duration && isTourDuration(params.duration) ? params.duration : "all",
    date: params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date) ? params.date : "",
    q: typeof params.q === "string" ? params.q.slice(0, 80) : "",
    sort: params.sort && validSorts.includes(params.sort) ? params.sort : "featured",
  };

  return <ToursExplorer tours={tours} initial={initial} />;
}
