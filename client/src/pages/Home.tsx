import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { productService } from '@/services/api';
import { ProductCard } from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import type { Product } from '@/types';

export function Home() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('');
  const [sort, setSort] = useState<string>('');
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ['products', search, category, sort, page],
    queryFn: () =>
      productService.list({ search, category, sort, page, limit: 12 }).then((r) => r.data || []),
  });

  const products: Product[] = data || [];
  const categories = [
    { name: 'All Categories', slug: '' },
    { name: 'Electronics', slug: 'electronics' },
    { name: 'Fashion', slug: 'fashion' },
    { name: 'Home & Living', slug: 'home-living' },
    { name: 'Sports & Outdoors', slug: 'sports-outdoors' },
    { name: 'Books & Media', slug: 'books-media' },
  ];

  const sorts = [
    { label: 'Featured', value: '' },
    { label: 'Price: Low to High', value: 'price_asc' },
    { label: 'Price: High to Low', value: 'price_desc' },
    { label: 'Rating: High to Low', value: 'rating_desc' },
    { label: 'Name: A to Z', value: 'name_asc' },
  ];

  if (isLoading) {
    return (
      <div className="container-page py-10">
        <div className="animate-pulse flex items-center gap-4 h-64">
          <div className="h-8 w-32 rounded bg-slate-200" />
          <div className="h-8 w-48 rounded bg-slate-200" />
          <div className="h-8 w-32 rounded bg-slate-200" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-page py-10 text-center text-red-600">
        <p>Failed to load products. Please try again later.</p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <div className="flex flex-col lg:flex-row gap-6">
        <aside className="lg:w-64 flex-shrink-0 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Search className="h-4 w-4" /> Search
            </div>
            <Input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search products..."
            />
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <SlidersHorizontal className="h-4 w-4" /> Category
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <Button
                  key={c.slug}
                  size="sm"
                  variant={category === c.slug ? 'default' : 'outline'}
                  onClick={() => { setCategory(c.slug); setPage(1); }}
                >
                  {c.name}
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <ArrowUpDown className="h-4 w-4" /> Sort by
            </div>
            <div className="space-y-1">
              {sorts.map((s) => (
                <Button
                  key={s.value}
                  size="sm"
                  variant={sort === s.value ? 'default' : 'outline'}
                  className="w-full text-left justify-start"
                  onClick={() => { setSort(s.value); setPage(1); }}
                >
                  {s.label}
                </Button>
              ))}
            </div>
          </div>
        </aside>

        <main className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-slate-900">Products</h1>
            <p className="text-slate-500">{products.length} item(s) found</p>
          </div>
          {products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500">No products match your filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
