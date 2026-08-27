import React from 'react';
import { Home, Package, ShoppingCart, Truck, User } from 'lucide-react';

interface MobileBottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onTabChange,
  cartCount,
  onOpenCart,
}) => {
  const navItems = [
    { id: 'store', label: 'Home', icon: Home },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'cart', label: 'Cart', icon: ShoppingCart, isCart: true },
    { id: 'tracker', label: 'Orders', icon: Truck },
    { id: 'account', label: 'Account', icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#FFFFFF] border-t border-[#E0E0E0] shadow-lg h-16 flex items-center justify-around px-2 pb-safe">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id || (item.id === 'products' && activeTab === 'store');

        if (item.isCart) {
          return (
            <button
              key={item.id}
              onClick={onOpenCart}
              className="relative flex flex-col items-center justify-center flex-1 py-1 text-center cursor-pointer select-none group"
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition-colors ${cartCount > 0 ? 'text-[#1B5E20]' : 'text-[#616161]'}`} />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 bg-[#FFB300] text-[#3E2723] font-mono-data font-bold text-[10px] rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center shadow">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className={`text-[11px] mt-1 font-medium transition-colors ${cartCount > 0 ? 'text-[#1B5E20] font-bold' : 'text-[#616161]'}`}>
                {item.label}
              </span>
            </button>
          );
        }

        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id === 'products' ? 'store' : item.id)}
            className="flex flex-col items-center justify-center flex-1 py-1 text-center cursor-pointer select-none group"
          >
            <Icon
              className={`w-5 h-5 transition-colors ${
                isActive ? 'text-[#1B5E20] stroke-[2.5]' : 'text-[#616161] stroke-[1.75]'
              }`}
            />
            <span
              className={`text-[11px] mt-1 transition-colors ${
                isActive ? 'text-[#1B5E20] font-bold' : 'text-[#616161] font-medium'
              }`}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
