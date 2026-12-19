import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { productService } from '@/services/api';
import { useCart } from '@/hooks/useCart';
import { Button } from '@/components/ui/button';
import { ShoppingCart, ArrowLeft, Star } from 'lucide-react';
import type { Product } from '@/types';

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { add } = useCart();
  const [quantity, setQuantity] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productService.get(id!).then((r) => r.data),
    enabled: !!id,
  });

  if (isLoading) return <div className="container-page py-10">Loading...</div>;
  if (error || !data) return (
    <div className="container-page py-10 text-center text-red-600">
      <p>Product not found.</p>
      <Link to="/" className="mt-4 inline-block text-brand-600 hover:underline">Back to products</Link>
    </div>
  );

  const product = data as Product;
  const inStock = product.stock_quantity > 0;
  const maxQty = product.stock_quantity;

  const handleAdd = () => {
    if (!inStock || quantity < 1 || quantity > maxQty) return;
    add(product.id, quantity);
    navigate('/cart');
  };

  return (
    <div className="container-page py-10">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-brand-600 mb-6 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to products
      </Link>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-slate-100 rounded-xl overflow-hidden aspect-[4/5]">
          <img src={product.image_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80'} alt={product.name} className="w-full h-full object-cover" />
        </div>
        <div className="space-y-5">
          <span className="text-[11px] uppercase tracking-wider text-brand-600 font-semibold">{product.category_name}</span>
          <h1 className="text-3xl font-bold text-slate-900">{product.name}</h1>
          <p className="text-slate-600 leading-relaxed">{product.description || 'No description available.'}</p>
          <div className="flex items-center gap-4 pt-4 border-t">
            <div className="flex items-center gap-1">
              <Star className="h-5 w-5 text-amber-400 fill-yellow-300" />
              <span className="font-semibold">{product.rating.toFixed(1)}</span>
            </div>
            <span className="text-lg font-bold text-brand-600">${product.price.toFixed(2)}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-700">Qty</span>
            <input
              type="number"
              min="1"
              max={maxQty}
              value={quantity}
              onChange={(e) => {
                const v = Math.max(1, Math.min(maxQty, Number(e.target.value) || 1));
                setQuantity(v);
              }}
              className="w-16 h-10 border border-input rounded-md text-center"
              disabled={!inStock}
            />
            <span className="text-sm text-slate-500">{inStock ? `${maxQty} in stock` : 'Out of stock'}</span>
          </div>
          <Button
            className="w-full py-3"
            onClick={handleAdd}
            disabled={!inStock || quantity < 1 || quantity > maxQty}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            {inStock ? 'Add to Cart' : 'Out of Stock'}
          </Button>
          {product.stock_quantity === 0 && (
            <p className="text-xs text-red-600">This product is currently out of stock.</p>
          )}
        </div>
      </div>
    </div>
  );
}
