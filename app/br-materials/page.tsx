import type { Metadata } from "next";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ProductGrid from "../components/ProductGrid";
import CollectionImagePreload from "../components/CollectionImagePreload";
import { getBrCatalog } from "@/lib/cms/br-queries";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: "Custom Corporate Gifts by Material in Dubai & UAE | The Unboxing",
  description:
    "Browse custom corporate gifts crafted in acrylic, wood, leather, marble, brass, crystal, and recycled materials across Dubai & the UAE.",
  path: "/br-materials",
});

export default async function BrMaterialsPage() {
  const catalog = await getBrCatalog();
  const preloadUrls = catalog.products.slice(0, 1).map((product) => product.image);

  return (
    <>
      <CollectionImagePreload urls={preloadUrls} waitFor={1} />
      <Header />
      <main>
        <section aria-label="By Materials" className="bg-white">
          <div className="px-5 pt-8 pb-5 sm:px-8 sm:pt-10 sm:pb-6 md:px-16">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="m-0 text-base leading-6 font-bold tracking-[-0.03em] text-black uppercase">
                By Materials
              </h1>
              <span className="text-xs leading-4 font-normal text-black">
                {catalog.products.length} products
              </span>
            </div>
            <p className="m-0 mt-2 max-w-[720px] text-xs leading-5 text-black/50">
              Browse the By Materials collection and contact our team for a tailored proposal.
            </p>
          </div>

          <div className="border-t border-[#e5e5e5] px-5 py-3 sm:px-8 sm:py-4 md:px-16">
            <div className="flex items-center justify-between text-xs leading-4 font-medium text-black">
              <button
                type="button"
                className="flex min-h-11 cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-xs leading-4 font-medium text-black md:min-h-0"
              >
                <span>
                  Sort By: <span className="font-bold">Category</span>
                </span>
              </button>
              <button
                type="button"
                className="flex min-h-11 cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-xs leading-4 font-medium text-black md:min-h-0"
              >
                Filters
              </button>
            </div>
          </div>

          {catalog.products.length > 0 ? (
            <ProductGrid
              items={catalog.products}
              categories={catalog.categories}
              hrefPrefix="/br-materials"
              priorityFirst
            />
          ) : (
            <section className="px-5 py-16 text-center sm:px-8 sm:py-20 md:px-16 md:py-28">
              <p className="m-0 text-xl font-light sm:text-2xl">Categories coming soon.</p>
              <p className="mx-auto mt-4 max-w-[520px] text-xs leading-5 text-black/50">
                Add By Materials categories and products from the admin panel — same workflow as Collections.
              </p>
            </section>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
