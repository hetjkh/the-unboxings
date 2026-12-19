import Header from "../components/Header";
import Footer from "../components/Footer";
import ProductGrid from "../components/ProductGrid";
import CollectionImagePreload from "../components/CollectionImagePreload";
import { getCatalog } from "@/lib/cms/queries";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata = pageMetadata({
  title: "All Products | Corporate Gifts & Branded Merchandise | The Unboxing",
  description:
    "Browse customizable corporate gifts, branded merchandise, drinkware, awards, apparel and packaging from The Unboxing in the UAE.",
  path: "/products",
});

export default async function ProductsPage() {
  const catalog = await getCatalog();
  // Warm only the LCP card — rest of the grid lazy-loads.
  const preloadUrls = catalog.products.slice(0, 1).map((product) => product.image);

  return (
    <>
      <CollectionImagePreload urls={preloadUrls} waitFor={1} />
      <Header />
      <main>
        <section aria-label="All Products" className="bg-white">
          <div className="px-5 pt-8 pb-5 sm:px-8 sm:pt-10 sm:pb-6 md:px-16">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="m-0 text-base leading-6 font-bold tracking-[-0.03em] text-black uppercase">
                All Products
              </h1>
              <span className="text-xs leading-4 font-normal text-black">
                {catalog.products.length} products
              </span>
            </div>
            <p className="m-0 mt-2 max-w-[720px] text-xs leading-5 text-black/50">
              Browse our full range of customizable corporate gifting products and contact our team for a tailored proposal.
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

          <ProductGrid items={catalog.products} categories={catalog.categories} priorityFirst />
        </section>
      </main>
      <Footer />
    </>
  );
}
