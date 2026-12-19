import type { Metadata } from 'next';
import CatalogueFlipBook from '@/app/product-catalogue/CatalogueFlipBook';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Product Catalogue | The Unboxing',
  description:
    'Browse The Unboxing product catalogue as a flip book — two pages at a time, with page-turn animation. Use arrow keys or go fullscreen.',
  path: '/catalogue',
});

export default function CataloguePage() {
  return <CatalogueFlipBook />;
}
