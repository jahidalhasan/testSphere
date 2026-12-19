import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import type { Product } from '@/types';

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const isOutOfStock = product.stock_quantity === 0;

  return (
    <Card className="h-full border-brand-100 hover:shadow-md transition-shadow">
      {product.image_url && (
        <div className="aspect-video bg-slate-100 overflow-hidden">
          <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
        </div>
      )}
      <CardContent className="p-4">
        <span className="text-[10px] uppercase tracking-wider text-brand-600 font-semibold mb-1 block">
          {product.category_name}
        </span>
        <Link to={`/products/${product.id}`}>
          <h3 className="font-semibold text-slate-900 mb-1 line-clamp-1">{product.name}</h3>
        </Link>
        <div className="flex items-baseline gap-2">
          <span className="font-bold text-brand-600">${product.price.toFixed(2)}</span>
          {isOutOfStock && <span className="text-xs font-medium text-red-600">Out of stock</span>}
        </div>
        <div className="flex items-center justify-between mt-3">
          <span className="text-xs text-slate-500">Rating {product.rating.toFixed(1)}</span>
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => { e.stopPropagation(); add(product.id, 1); }}
            disabled={isOutOfStock}
          >
            <ShoppingCart className="h-3.5 w-3.5 mr-1" />
            {isOutOfStock ? 'Out of stock' : 'Add'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
