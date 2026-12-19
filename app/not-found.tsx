import Link from "next/link";
import Header from "./components/Header";
import Footer from "./components/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex flex-1 flex-col bg-white text-black">
        <section
          aria-labelledby="not-found-heading"
          className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 py-24 sm:px-8 md:px-16 md:py-32"
        >
          <div className="border-t border-black pt-8">
            <p className="m-0 text-[10px] font-medium tracking-[0.22em] text-black/45 uppercase">
              Error 404
            </p>
            <h1
              id="not-found-heading"
              className="m-0 mt-5 text-[clamp(2.25rem,7vw,5.5rem)] leading-[0.92] font-light tracking-[-0.05em] uppercase"
            >
              Page not found.
            </h1>
            <p className="m-0 mt-6 max-w-[520px] text-sm leading-6 text-black/60 md:text-base md:leading-7">
              The page you&apos;re looking for may have moved or no longer exists. Explore our curated corporate gifting collections or start a conversation with our Dubai team.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/products"
                className="inline-flex min-h-12 items-center justify-center bg-black px-8 text-xs font-bold tracking-[0.06em] text-white uppercase no-underline"
              >
                Explore Collections
              </Link>
              <Link
                href="/resources"
                className="inline-flex min-h-12 items-center justify-center border border-black px-8 text-xs font-bold tracking-[0.06em] text-black uppercase no-underline"
              >
                Read The Journal
              </Link>
              <Link
                href="/contact-us"
                className="inline-flex min-h-12 items-center justify-center border border-black/25 px-8 text-xs font-bold tracking-[0.06em] text-black uppercase no-underline"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
