import type { Metadata } from 'next';
import CatalogueFlipBook from '@/app/product-catalogue/CatalogueFlipBook';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: '2026 Corporate Gifting Catalogue Dubai & UAE | The Unboxing',
  description:
    'Explore The Unboxing 2026 interactive corporate gifting catalogue featuring luxury executive sets, branded merchandise, custom packaging, and UAE delivery.',
  path: '/catalogue',
});

export default function CataloguePage() {
  return (
    <>
      <h1 className="sr-only">The Unboxing 2026 Corporate Gifting Catalogue UAE</h1>
      <CatalogueFlipBook />
    </>
  );
}
