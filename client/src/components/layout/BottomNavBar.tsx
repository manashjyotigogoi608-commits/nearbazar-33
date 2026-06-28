import React from 'react';
import { Home, Search, ShoppingCart, Grid3X3, User } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';

const navItems = [
  { icon: Home, label: 'Home', path: '/' },
  { icon: Search, label: 'Search', path: '/search' },
  { icon: ShoppingCart, label: 'Cart', path: '/cart' },
  { icon: Grid3X3, label: 'Categories', path: '/categories' },
  { icon: User, label: 'Account', path: '/account' },
];

export function BottomNavBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { items } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const cartCount = items.reduce((s, i) => s + i.quantity, 0);

  const handleNav = (path: string) => {
    if (path === '/cart' && !isAuthenticated) {
      navigate('/auth');
      return;
    }
    navigate(path);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 safe-area-pb">
      <div className="flex items-center justify-around h-[60px]">
        {navItems.map(({ icon: Icon, label, path }) => {
          const isActive = location.pathname === path;
          const isCart = path === '/cart';

          return (
            <button
              key={path}
              onClick={() => handleNav(path)}
              className="flex flex-col items-center justify-center flex-1 h-full gap-0.5"
            >
              <div className="relative">
                <Icon
                  size={22}
                  className={isActive ? 'text-[#E8730A]' : 'text-gray-500'}
                  fill={isActive ? '#E8730A' : 'none'}
                />
                {isCart && cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-[#E8730A] text-white text-[9px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                )}
              </div>
              <span className={`text-[10px] font-medium ${isActive ? 'text-[#E8730A]' : 'text-gray-500'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
