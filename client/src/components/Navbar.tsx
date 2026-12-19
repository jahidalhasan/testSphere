import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/hooks/useCart';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ShoppingCart, LayoutGrid, User, LogOut, ShieldCheck } from 'lucide-react';

export function Navbar() {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const { itemCount } = useCart();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container-page flex h-14 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-600">
            <LayoutGrid className="h-5 w-5 text-white" />
          </div>
          <span className="font-semibold tracking-tight text-brand-600">TestSphere<span className="text-slate-900">Store</span></span>
        </Link>

        <div className="flex items-center gap-1">
          <Link
            to="/cart"
            className="relative p-2 text-slate-600 hover:text-brand-600"
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 px-[2px] text-xs font-semibold text-white">
                {itemCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <DropdownMenu open={open} onOpenChange={setOpen}>
              <DropdownMenuTrigger className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-md">
                <User className="h-4 w-4" /> {user?.name}
                <LogOut className="ml-1 h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuItem className="text-sm" onSelect={() => { setOpen(false); navigate('/orders'); }}>
                  My Orders
                </DropdownMenuItem>
                {isAdmin && (
                  <>
                    <DropdownMenuItem className="text-sm" onSelect={() => { setOpen(false); navigate('/admin'); }}>
                      Admin Dashboard <ShieldCheck className="ml-2 h-3.5 w-3.5" />
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-sm" onSelect={() => { setOpen(false); navigate('/admin/products'); }}>
                      Manage Products
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuItem className="text-sm text-red-500" onSelect={handleLogout}>
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button asChild size="sm">
                <Link to="/login"><User className="h-4 w-4 mr-2" />Sign in</Link>
              </Button>
              <Button size="sm" asChild>
                <Link to="/register"><User className="h-4 w-4 mr-2" />Register</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
