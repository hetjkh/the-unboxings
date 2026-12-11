import { NextResponse } from "next/server";
import { getNavCatalog } from "@/lib/cms/queries";
import { getBrCatalog } from "@/lib/cms/br-queries";
import { buildNavCatalog } from "@/lib/cms/nav";

export const revalidate = 60;

export async function GET() {
  const [catalog, brCatalog] = await Promise.all([getNavCatalog(), getBrCatalog()]);
  const nav = buildNavCatalog({
    ...catalog,
    brCategories: brCatalog.categories,
  });

  return NextResponse.json(nav, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
