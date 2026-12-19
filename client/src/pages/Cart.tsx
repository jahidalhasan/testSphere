import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/hooks/useCart';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Minus, Plus, Trash2, ShoppingCart, AlertTriangle } from 'lucide-react';
export function Cart() {
  const { isAuthenticated } = useAuth();
  const { items, subtotal, itemCount, fetch, update, remove } = useCart();
  const navigate = useNavigate();

  const handleRefresh = () => { void fetch(); };

  if (!isAuthenticated) {
    return (
      <div className="container-page py-10 text-center">
        <Card>
          <CardContent className="py-12">
            <AlertTriangle className="h-8 w-8 mx-auto text-amber-500 mb-3" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Please sign in</h3>
            <p className="text-slate-500 mb-6">You must be signed in to view your cart.</p>
            <Button asChild>
              <Link to="/login">Sign in</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              <ArrowIcon /> Refresh
            </Button>
          </div>
          {items.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingCart className="h-16 w-16 mx-auto text-slate-300 mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Your cart is empty</h3>
              <p className="text-slate-500 mb-6">Looks like you haven't added anything yet.</p>
              <Button asChild>
                <Link to="/">Browse products</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <Card key={item.product_id} className="flex flex-col gap-4 p-4 border-brand-50">
                  <div className="flex items-center gap-4">
                    {item.image_url && (
                      <img src={item.image_url} alt={item.name} className="h-20 w-20 rounded-md object-cover" />
                    )}
                    <div className="flex-1">
                      <Link to={`/products/${item.product_id}`}>
                        <h4 className="font-semibold text-slate-900 line-clamp-1">{item.name}</h4>
                      </Link>
                      <p className="text-sm text-slate-500">${item.price.toFixed(2)} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => update(item.product_id, Math.max(1, (item.quantity || 1) - 1))}><Minus className="h-4 w-4" /></Button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <Button size="sm" variant="outline" onClick={() => update(item.product_id, (item.quantity || 1) + 1)}><Plus className="h-4 w-4" /></Button>
                      <Button size="sm" variant="outline" onClick={() => remove(item.product_id)} className="text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </div>
                  <div className="mt-2 flex justify-end">
                    <span className="font-semibold">${((item.price || 0) * (item.quantity || 1)).toFixed(2)}</span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
        <div className="lg:w-80">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Subtotal ({itemCount} item{itemCount !== 1 ? 's' : ''})</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="h-px bg-slate-200 my-2" />
              <div className="flex justify-between text-lg font-bold">
                <span className="text-slate-900">Total</span>
                <span className="text-brand-600">${subtotal.toFixed(2)}</span>
              </div>
            </CardContent>
            <CardFooter>
              {items.length === 0 ? (
                <Button variant="outline" className="w-full" disabled>Checkout</Button>
              ) : (
                <Button className="w-full bg-brand-600 hover:bg-brand-700" onClick={() => navigate('/checkout')}>
                  Proceed to checkout
                </Button>
              )}
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ArrowIcon() {
  return <span className="flex items-center gap-1"><span className="h-4 w-4">↻</span></span>;
}
