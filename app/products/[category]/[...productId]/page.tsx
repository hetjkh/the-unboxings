import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import Footer from "../../../components/Footer";
import Header from "../../../components/Header";
import FormattedText from "../../../components/FormattedText";
import CmsImage from "../../../components/CmsImage";
import JsonLd from "../../../components/JsonLd";
import { getCatalog } from "@/lib/cms/queries";
import { plainTextFromRich } from "@/lib/cms/rich-text";
import { buildProductSlugMap, resolveProductByRouteSegment } from "@/lib/cms/slugs";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, productJsonLd } from "@/lib/structured-data";

export const revalidate = 60;

/** Heavy client form — load after first paint so product page opens faster. */
const StartProjectForm = dynamic(() => import("../../../components/StartProjectForm"), {
  loading: () => (
    <div
      className="min-h-[480px] animate-pulse rounded-sm bg-black/[0.04]"
      aria-label="Loading project form"
    />
  ),
});


type ProductPageParams = {
  category: string;
  productId: string[];
};

function resolveProductId(segments: string[]): string {
  return segments.join("/");
}

export async function generateStaticParams() {
  const catalog = await getCatalog();
  const slugMap = buildProductSlugMap(catalog.products);
  return catalog.products.map((product) => ({
    category: product.categorySlug,
    productId: [slugMap.get(product._id) ?? product._id],
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<ProductPageParams>;
}): Promise<Metadata> {
  const { category: categorySlug, productId } = await params;
  const catalog = await getCatalog();
  const resolved = resolveProductByRouteSegment(
    catalog.products,
    categorySlug,
    resolveProductId(productId),
  );
  if (!resolved) return { title: "Product | The Unboxing" };
  const { product, canonicalSlug } = resolved;
  const category = catalog.categories.find((item) => item.slug === product.categorySlug);
  const name = plainTextFromRich(product.name);
  const categoryName = plainTextFromRich(category?.name ?? "Corporate Gifts");
  return pageMetadata({
    title: `${name} — ${categoryName} UAE | The Unboxing`,
    description: `${plainTextFromRich(product.description)} Custom branding, bespoke packaging & UAE delivery by The Unboxing.`,
    path: `/products/${product.categorySlug}/${canonicalSlug}`,
    image: product.image,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<ProductPageParams>;
}) {
  const { category: categorySlug, productId } = await params;
  const id = resolveProductId(productId);

  const catalog = await getCatalog();
  const resolved = resolveProductByRouteSegment(catalog.products, categorySlug, id);
  if (!resolved) notFound();

  const { product, canonicalSlug, isLegacyId } = resolved;
  if (isLegacyId) {
    permanentRedirect(`/products/${product.categorySlug}/${canonicalSlug}`);
  }

  const slugMap = buildProductSlugMap(catalog.products);
  const category = catalog.categories.find((item) => item.slug === product.categorySlug);
  const name = plainTextFromRich(product.name);
  const description = plainTextFromRich(product.description);
  const categoryName = plainTextFromRich(category?.name ?? "Products");
  const canonicalPath = `/products/${product.categorySlug}/${canonicalSlug}`;
  const categoryProducts = catalog.products.filter((item) => item.categorySlug === product.categorySlug);
  const productIndex = categoryProducts.findIndex((item) => item._id === product._id);
  const formVariant =
    product.categorySlug === "events-activations" && productIndex >= 0 && productIndex < 16
      ? "activation"
      : "default";

  const related = [
    ...catalog.products.filter(
      (item) => item.categorySlug === product.categorySlug && item._id !== product._id,
    ),
    ...catalog.products.filter(
      (item) => item.categorySlug !== product.categorySlug && item._id !== product._id,
    ),
  ].slice(0, 8);

  return (
    <>
      <JsonLd
        data={[
          productJsonLd({
            name,
            description,
            image: product.image,
            path: canonicalPath,
            categoryName,
            sku: canonicalSlug,
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Products", path: "/products" },
            { name: categoryName, path: `/products/${product.categorySlug}` },
            { name, path: canonicalPath },
          ]),
        ]}
      />
      <Header />
      <main className="bg-white">
        <section
          id="product-brief"
          aria-labelledby="product-heading"
          className="scroll-mt-18 border-b border-black/15"
        >
          <div className="mx-auto grid max-w-[1440px] lg:grid-cols-2">
            <div className="lg:sticky lg:top-[var(--header-height)] lg:self-start">
              <div className="relative aspect-[4/3] overflow-hidden bg-white sm:aspect-square">
                <CmsImage
                  src={product.image}
                  alt={name}
                  fill
                  priority
                  className="object-contain object-center"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>

              <div className="px-5 pb-8 pt-3 sm:px-6 sm:pb-10 md:px-8">
                <p className="m-0 text-[10px] font-bold tracking-[0.14em] text-black/40 uppercase">
                  <Link
                    href={`/products/${product.categorySlug}`}
                    className="text-inherit no-underline hover:text-black"
                  >
                    Products / {categoryName}
                  </Link>
                </p>
                <h1
                  id="product-heading"
                  className="m-0 mt-3 text-[clamp(1.6rem,3.8vw,3rem)] leading-[0.95] font-light tracking-[-0.04em] uppercase"
                >
                  <FormattedText html={product.name} />
                </h1>
                <div className="m-0 mt-4 max-w-[520px] text-sm leading-6 text-black/60">
                  <FormattedText html={product.description} as="div" />
                </div>
                <p className="m-0 mt-4 text-sm italic text-black/45">Pricing on request</p>

                <dl className="m-0 mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-black/15 pt-5 text-xs">
                  <div>
                    <dt className="text-[10px] font-medium tracking-[0.14em] text-black/40 uppercase">
                      Customization
                    </dt>
                    <dd className="m-0 mt-1 leading-5 text-black/75">
                      Laser engraving, debossing, foil &amp; bespoke packaging
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-medium tracking-[0.14em] text-black/40 uppercase">
                      Order Volume
                    </dt>
                    <dd className="m-0 mt-1 leading-5 text-black/75">
                      Executive batches &amp; bulk corporate orders
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-medium tracking-[0.14em] text-black/40 uppercase">
                      Delivery
                    </dt>
                    <dd className="m-0 mt-1 leading-5 text-black/75">
                      Dubai, Abu Dhabi, UAE &amp; worldwide shipping
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-medium tracking-[0.14em] text-black/40 uppercase">
                      Sampling
                    </dt>
                    <dd className="m-0 mt-1 leading-5 text-black/75">
                      Visual mockups &amp; pre-production samples available
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="flex flex-col bg-[#f1f0ec] px-5 py-10 sm:px-8 sm:py-14 md:px-12 md:py-16">
              <div>
                <span className="text-[10px] font-medium tracking-[0.2em] text-black/40">
                  01 / PROJECT BRIEF
                </span>
                <h2 className="m-0 mt-4 text-[clamp(1.75rem,3vw,2.75rem)] leading-[0.95] font-light tracking-[-0.05em] uppercase">
                  Start Your Project
                </h2>
                <p className="m-0 mt-4 max-w-[420px] text-sm leading-6 text-black/55">
                  Tell us how you&apos;d like to use this piece. We&apos;ll turn it into a considered creative direction.
                </p>
              </div>

              <div className="mt-10">
                <StartProjectForm
                  productName={name}
                  productCategory={categoryName}
                  formVariant={formVariant}
                />
              </div>
            </div>
          </div>
        </section>

        {related.length > 0 ? (
          <section
            aria-labelledby="more-products-heading"
            className="bg-white px-5 py-14 sm:px-8 md:px-16 md:py-20"
          >
            <div className="mx-auto max-w-[1440px]">
              <header className="flex flex-wrap items-end justify-between gap-4 border-b border-black/15 pb-6">
                <div>
                  <p className="m-0 text-[10px] font-medium tracking-[0.2em] text-black/40 uppercase">
                    Continue exploring
                  </p>
                  <h2
                    id="more-products-heading"
                    className="m-0 mt-3 text-[clamp(1.75rem,4vw,3rem)] leading-[0.95] font-light tracking-[-0.04em] uppercase"
                  >
                    More to discover
                  </h2>
                </div>
                <Link
                  href={`/products/${product.categorySlug}`}
                  className="text-[11px] font-bold tracking-[0.06em] text-black uppercase no-underline"
                >
                  View collection →
                </Link>
              </header>

              <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-4">
                {related.map((item) => {
                  const itemName = plainTextFromRich(item.name);
                  const itemSlug = slugMap.get(item._id) ?? item._id;
                  const href = `/products/${item.categorySlug}/${itemSlug}`;
                  return (
                    <Link
                      key={item._id}
                      href={href}
                      className="group block text-black no-underline"
                    >
                      <div className="relative aspect-square overflow-hidden bg-white">
                        <CmsImage
                          src={item.image}
                          alt={itemName}
                          fill
                          className="object-contain object-center transition-transform duration-500 group-hover:scale-[1.03]"
                          sizes="(max-width: 768px) 50vw, 25vw"
                        />
                      </div>
                      <h3 className="m-0 mt-3 line-clamp-2 text-[11px] leading-4 font-normal tracking-[-0.01em] sm:text-xs sm:leading-5">
                        <FormattedText html={item.name} />
                      </h3>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        ) : null}
      </main>
      <Footer />
    </>
  );
}
