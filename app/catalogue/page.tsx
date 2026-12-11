import type { Metadata } from 'next';
import CatalogueFlipBook from '@/app/product-catalogue/CatalogueFlipBook';

export const metadata: Metadata = {
  title: 'Product Catalogue | The Unboxing',
  description:
    'Browse The Unboxing product catalogue as a flip book — two pages at a time, with page-turn animation. Use arrow keys or go fullscreen.',
  alternates: { canonical: '/catalogue' },
};

export default function CataloguePage() {
  return <CatalogueFlipBook />;
}
