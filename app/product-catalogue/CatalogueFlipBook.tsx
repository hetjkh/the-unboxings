'use client';

import Link from 'next/link';
import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import HTMLFlipBook from 'react-pageflip';
import styles from './catalogue-flip.module.css';

type FlipApi = {
  pageFlip: () => {
    flipNext: () => void;
    flipPrev: () => void;
    turnToPage: (page: number) => void;
    getCurrentPageIndex: () => number;
    getPageCount: () => number;
  };
};

type CatalogueData = {
  styles: string;
  pages: string[];
  labels: string[];
};

const A4_WIDTH_PX = (210 * 96) / 25.4;
const PAGE_SCOPE = '.catalogue-flip-page';

/** Nest catalogue.html CSS under each flip page so ink/paper colors match scroll view. */
function scopeCatalogueCss(css: string) {
  const nested = css
    .replace(/@media\s+print\s*\{[\s\S]*?\n\}/g, '')
    .replace(/:root\b/g, '&')
    .replace(/\bbody\b/g, '&')
    .replace(/\bhtml\b/g, '&');
  return `${PAGE_SCOPE}{\n${nested}\n}`;
}

const FlipPage = forwardRef<HTMLDivElement, { html: string; scale: number; index: number }>(
  function FlipPage({ html, scale, index }, ref) {
    return (
      <div className={styles.page} ref={ref} data-page={index + 1}>
        <div
          className={`${styles.pageInner} catalogue-flip-page`}
          style={{ transform: `scale(${scale})` }}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    );
  },
);

function useCatalogue(): { data: CatalogueData | null; error: string | null } {
  const [data, setData] = useState<CatalogueData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(`/catalogue.html?v=${Date.now()}`, { cache: 'no-store' });
        if (!response.ok) throw new Error(`Could not load catalogue (${response.status})`);
        const html = await response.text();
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const catalogueStyles = [...doc.querySelectorAll('style')].map((node) => node.textContent ?? '').join('\n');
        const shells = [...doc.querySelectorAll('.page-shell')];
        if (!shells.length) throw new Error('No catalogue pages found');
        const pages = shells.map((shell) => shell.outerHTML);
        const labels = shells.map((shell, index) => {
          const label = shell.querySelector('.sheet')?.getAttribute('aria-label') ?? '';
          return label.replace(/^Page\s+\d+:\s*/i, '') || `Page ${index + 1}`;
        });
        if (!cancelled) setData({ styles: catalogueStyles, pages, labels });
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load catalogue');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, error };
}

function useBookSize(isFullscreen: boolean) {
  const [size, setSize] = useState({
    width: 400,
    height: 566,
    scale: 400 / A4_WIDTH_PX,
    spread: true,
  });

  useEffect(() => {
    const update = () => {
      const pad = window.innerWidth <= 900 ? 20 : isFullscreen ? 32 : 56;
      const chrome = isFullscreen ? 96 : 160;
      const availableWidth = Math.max(280, window.innerWidth - pad);
      const availableHeight = Math.max(360, window.innerHeight - chrome);
      const spread = window.innerWidth >= 900;
      const pageWidth = spread
        ? Math.min((availableWidth * 0.92) / 2, availableHeight * (210 / 297))
        : Math.min(availableWidth * 0.92, availableHeight * (210 / 297));
      const width = Math.floor(pageWidth);
      const height = Math.floor(width * (297 / 210));
      setSize({ width, height, scale: width / A4_WIDTH_PX, spread });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [isFullscreen]);

  return size;
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export default function CatalogueFlipBook() {
  const { data, error } = useCatalogue();
  const viewerRef = useRef<HTMLDivElement | null>(null);
  const bookRef = useRef<FlipApi | null>(null);
  const [current, setCurrent] = useState(0);
  const [pageCount, setPageCount] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const size = useBookSize(isFullscreen);

  useEffect(() => {
    if (!data?.styles) return;
    const tag = document.createElement('style');
    tag.setAttribute('data-catalogue-flip', 'true');
    tag.textContent = scopeCatalogueCss(data.styles);
    document.head.appendChild(tag);
    return () => {
      tag.remove();
    };
  }, [data?.styles]);

  useEffect(() => {
    if (!data) return;
    const timer = window.setTimeout(() => {
      const api = bookRef.current?.pageFlip();
      if (api) {
        setPageCount(api.getPageCount());
        setCurrent(api.getCurrentPageIndex());
      }
    }, 50);
    return () => window.clearTimeout(timer);
  }, [data, size.width, size.height]);

  useEffect(() => {
    const onFullscreenChange = () => {
      const active = document.fullscreenElement === viewerRef.current;
      setIsFullscreen(active);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const onFlip = useCallback((event: { data: number }) => {
    setCurrent(event.data);
  }, []);

  const getFlip = useCallback(() => {
    const api = bookRef.current;
    if (!api || typeof api.pageFlip !== 'function') return null;
    try {
      return api.pageFlip();
    } catch {
      return null;
    }
  }, []);

  const flipNext = useCallback(() => getFlip()?.flipNext(), [getFlip]);
  const flipPrev = useCallback(() => getFlip()?.flipPrev(), [getFlip]);
  const jumpTo = useCallback((index: number) => getFlip()?.turnToPage(index), [getFlip]);

  const toggleFullscreen = useCallback(async () => {
    const el = viewerRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      // Fullscreen can be blocked by the browser; ignore quietly.
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault();
        flipNext();
        return;
      }
      if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault();
        flipPrev();
        return;
      }
      if (event.key === 'f' || event.key === 'F') {
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        event.preventDefault();
        void toggleFullscreen();
        return;
      }
      if (event.key === 'Escape' && document.fullscreenElement === viewerRef.current) {
        void document.exitFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flipNext, flipPrev, toggleFullscreen]);

  const spreadLabel = useMemo(() => {
    if (!pageCount) return '';
    const left = current + 1;
    const right = Math.min(current + 2, pageCount);
    if (current === 0 || left === right) return `${String(left).padStart(2, '0')} / ${String(pageCount).padStart(2, '0')}`;
    return `${String(left).padStart(2, '0')}–${String(right).padStart(2, '0')} / ${String(pageCount).padStart(2, '0')}`;
  }, [current, pageCount]);

  if (error) {
    return (
      <div className={styles.viewer} ref={viewerRef}>
        <div className={styles.error}>
          <p>{error}</p>
          <p>
            <Link href="/catalogue.html">Open scroll catalogue</Link>
          </p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={styles.viewer} ref={viewerRef}>
        <div className={styles.loading}>
          <p>Opening the catalogue…</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.viewer} ref={viewerRef} data-fullscreen={isFullscreen ? 'true' : 'false'}>
      <header className={styles.toolbar}>
        <div className={styles.brand}>
          <strong>The Unboxing / The Art of Giving</strong>
          <p>Flip through the collection · ← → keys · two pages at a time</p>
        </div>
        <div className={styles.controls}>
          <button type="button" onClick={flipPrev} disabled={current <= 0} aria-label="Previous pages">
            ← Prev
          </button>
          <button type="button" onClick={flipNext} disabled={current >= Math.max(0, pageCount - 1)} aria-label="Next pages">
            Next →
          </button>
          <select
            id="flip-page-picker"
            value={current}
            onChange={(event) => jumpTo(Number(event.target.value))}
            aria-label="Jump to catalogue page"
          >
            {data.labels.map((label, index) => (
              <option key={`${label}-${index}`} value={index}>
                {String(index + 1).padStart(2, '0')} — {label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            aria-pressed={isFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            {isFullscreen ? 'Exit full screen' : 'Full screen'}
          </button>
          <Link href="/catalogue.html">Scroll / Print</Link>
        </div>
      </header>

      <div className={styles.stage}>
        <div className={styles.bookWrap}>
          <HTMLFlipBook
            ref={bookRef as never}
            width={size.width}
            height={size.height}
            size="fixed"
            minWidth={260}
            maxWidth={720}
            minHeight={360}
            maxHeight={1000}
            showCover
            usePortrait={!size.spread}
            drawShadow
            flippingTime={900}
            useMouseEvents
            showPageCorners
            disableFlipByClick={false}
            maxShadowOpacity={0.4}
            mobileScrollSupport
            onFlip={onFlip}
            className="catalogue-flipbook"
            startPage={0}
            startZIndex={0}
            autoSize={false}
            clickEventForward
            swipeDistance={25}
          >
            {data.pages.map((html, index) => (
              <FlipPage key={index} html={html} scale={size.scale} index={index} />
            ))}
          </HTMLFlipBook>
        </div>
      </div>

      <p className={styles.status} aria-live="polite">
        {spreadLabel}
        <span className={styles.hint}> · ← → to flip · F fullscreen</span>
      </p>
    </div>
  );
}
