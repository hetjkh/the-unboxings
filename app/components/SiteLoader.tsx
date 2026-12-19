"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { gsap as GsapNS } from "gsap";
import {
  isCollectionPath,
  prepareSiteLoader,
  resetCollectionImagesReady,
  resetHeroVideoReady,
  signalSiteLoaderComplete,
  signalSiteLoaderExiting,
  waitForCollectionImagesReady,
  waitForHeroVideoReady,
} from "./site-loader-events";

export { SITE_LOADER_COMPLETE_EVENT, HERO_VIDEO_READY_EVENT } from "./site-loader-events";

type GsapTimeline = ReturnType<typeof GsapNS.timeline>;

function finishLoader() {
  signalSiteLoaderComplete();
}

function playBrandLoader(
  gsap: typeof GsapNS,
  els: {
    overlay: HTMLElement;
    theWord: HTMLElement;
    unboxingWord: HTMLElement;
    line: HTMLElement;
  },
  waitForMedia: () => Promise<void>,
  onDone: () => void,
  isCancelled: () => boolean,
): GsapTimeline {
  const { overlay, theWord, unboxingWord, line } = els;
  const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });

  gsap.set(overlay, { autoAlpha: 1, yPercent: 0, clearProps: "transform" });
  gsap.set([theWord, unboxingWord, line], { autoAlpha: 0 });
  gsap.set(unboxingWord, { y: 28, clipPath: "inset(100% 0% 0% 0%)" });
  gsap.set(theWord, { y: 12 });
  gsap.set(line, { scaleX: 0, transformOrigin: "left center" });

  timeline
    .to(theWord, { autoAlpha: 1, y: 0, duration: 0.7 }, 0)
    .to(
      unboxingWord,
      {
        autoAlpha: 1,
        y: 0,
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.05,
        ease: "power4.out",
      },
      0.12,
    )
    .to(line, { autoAlpha: 1, scaleX: 1, duration: 0.85, ease: "power2.inOut" }, 0.8)
    .to({}, { duration: 0.35 })
    .add(() => {
      timeline.pause();
      void waitForMedia().then(() => {
        if (isCancelled()) {
          onDone();
          return;
        }
        // Drop the white boot cover so the hero is already painted under the slide-away.
        signalSiteLoaderExiting();
        timeline.resume();
      });
    })
    .to(
      [theWord, unboxingWord],
      {
        y: -18,
        autoAlpha: 0,
        duration: 0.55,
        stagger: 0.04,
        ease: "power3.in",
      },
    )
    .to(
      line,
      {
        scaleX: 0,
        transformOrigin: "right center",
        autoAlpha: 0,
        duration: 0.45,
        ease: "power2.in",
      },
      "<0.1",
    )
    .to(
      overlay,
      {
        yPercent: -100,
        duration: 0.95,
        ease: "power4.inOut",
        onComplete: onDone,
      },
      "-=0.2",
    );

  return timeline;
}

function isAutomatedCrawler() {
  if (typeof navigator === "undefined") return false;
  return /bot|crawler|spider|lighthouse|pagespeed|headless|prerender|slurp|bingpreview/i.test(
    navigator.userAgent || "",
  );
}

function shouldRunIntroLoader(pathname: string) {
  if (pathname !== "/" && pathname !== "") return false;
  if (typeof window === "undefined") return false;
  if (isAutomatedCrawler()) return false;
  try {
    if (sessionStorage.getItem("tu-intro-seen") === "1") return false;
  } catch {
    // Ignore storage restriction.
  }
  return true;
}

export default function SiteLoader() {
  const pathname = usePathname();
  const overlayRef = useRef<HTMLDivElement>(null);
  const theRef = useRef<HTMLSpanElement>(null);
  const unboxingRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const runIdRef = useRef(0);

  useLayoutEffect(() => {
    const runId = ++runIdRef.current;
    let cancelled = false;
    let timeline: GsapTimeline | null = null;
    let failSafe = 0;

    if (!shouldRunIntroLoader(pathname || "/")) {
      finishLoader();
      const hideRaf = window.requestAnimationFrame(() => {
        if (!cancelled) setVisible(false);
      });
      return () => {
        cancelled = true;
        window.cancelAnimationFrame(hideRaf);
      };
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      finishLoader();
      const hideRaf = window.requestAnimationFrame(() => {
        if (!cancelled) setVisible(false);
      });
      return () => {
        cancelled = true;
        window.cancelAnimationFrame(hideRaf);
      };
    }

    try {
      sessionStorage.setItem("tu-intro-seen", "1");
    } catch {
      // Ignore storage restriction.
    }

    prepareSiteLoader();
    if (isCollectionPath(pathname)) resetCollectionImagesReady();
    if (pathname === "/" || pathname === "") resetHeroVideoReady();

    let innerRaf = 0;
    const raf = window.requestAnimationFrame(() => {
      if (cancelled || runId !== runIdRef.current) return;
      setVisible(true);

      innerRaf = window.requestAnimationFrame(() => {
        if (cancelled || runId !== runIdRef.current) return;

        const overlay = overlayRef.current;
        const theWord = theRef.current;
        const unboxingWord = unboxingRef.current;
        const line = lineRef.current;

        if (!overlay || !theWord || !unboxingWord || !line) {
          finishLoader();
          setVisible(false);
          return;
        }

        void import("gsap").then(({ default: gsap }) => {
          if (cancelled || runId !== runIdRef.current) return;
          timeline = playBrandLoader(
            gsap,
            { overlay, theWord, unboxingWord, line },
            () =>
              isCollectionPath(pathname)
                ? waitForCollectionImagesReady(600)
                : waitForHeroVideoReady(800),
            () => {
              finishLoader();
              setVisible(false);
            },
            () => cancelled || runId !== runIdRef.current,
          );
        });
      });
    });

    failSafe = window.setTimeout(() => {
      if (cancelled || runId !== runIdRef.current) return;
      finishLoader();
      setVisible(false);
    }, 4000);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      window.cancelAnimationFrame(innerRaf);
      window.clearTimeout(failSafe);
      timeline?.kill();
    };
  }, [pathname]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-white"
    >
      <div className="flex flex-col items-center px-6 text-center">
        <div className="flex items-baseline justify-center gap-[0.35em] whitespace-nowrap">
          <span
            ref={theRef}
            className="text-[clamp(1rem,2.8vw,1.875rem)] font-medium tracking-normal text-black uppercase max-md:text-[clamp(0.65rem,2.8vw,1rem)]"
          >
            The
          </span>
          <span
            ref={unboxingRef}
            className="text-[clamp(3.5rem,14vw,9.5rem)] leading-[0.82] font-bold tracking-[-0.045em] text-black uppercase max-md:text-[12vw]"
          >
            Unboxing
          </span>
        </div>
        <span
          ref={lineRef}
          aria-hidden="true"
          className="mt-8 block h-px w-[min(220px,42vw)] bg-black/20"
        />
      </div>
    </div>
  );
}
