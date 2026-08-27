import React, { useState, useEffect } from 'react';
import { UserRole } from '../types';
import { auth, signInWithGoogle, logOut } from '../lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { 
  Flame, 
  ShoppingCart, 
  Bell, 
  Sparkles, 
  ShieldCheck, 
  User, 
  Truck, 
  Building2, 
  Coins, 
  Factory, 
  MapPin, 
  Calculator, 
  Search, 
  Menu, 
  X,
  Wifi,
  WifiOff,
  LogIn,
  LogOut
} from 'lucide-react';

interface NavbarProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAiAdvisor: () => void;
  unreadNotificationCount?: number;
  onOpenNotifications?: () => void;
  isOffline?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  onRoleChange,
  activeTab,
  onTabChange,
  cartCount,
  onOpenCart,
  onOpenAiAdvisor,
  unreadNotificationCount = 0,
  onOpenNotifications = () => {},
  isOffline = false,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
    });
    return () => unsub();
  }, []);

  const roleLabels: { [key in UserRole]: { label: string; icon: React.ReactNode; color: string } } = {
    CUSTOMER: { label: 'Customer Store', icon: <ShoppingCart className="w-3.5 h-3.5" />, color: 'bg-emerald-700 text-white' },
    OWNER: { label: 'Owner ERP', icon: <Building2 className="w-3.5 h-3.5" />, color: 'bg-amber-600 text-white' },
    FINANCE: { label: 'Finance & Tax', icon: <Coins className="w-3.5 h-3.5" />, color: 'bg-blue-600 text-white' },
    PRODUCTION: { label: 'Production Mgr', icon: <Factory className="w-3.5 h-3.5" />, color: 'bg-orange-600 text-white' },
    DELIVERY: { label: 'Delivery Driver', icon: <Truck className="w-3.5 h-3.5" />, color: 'bg-purple-600 text-white' },
    DISTRIBUTOR: { label: 'Distributor Portal', icon: <MapPin className="w-3.5 h-3.5" />, color: 'bg-teal-600 text-white' },
  };

  const customerNavItems = [
    { id: 'store', label: 'Briquettes & Stoves' },
    { id: 'calculator', label: 'ROI Calculator', icon: <Calculator className="w-4 h-4 mr-1 text-amber-300" /> },
    { id: 'distributors', label: 'Find Distributors' },
    { id: 'tracker', label: 'Track Order' },
    { id: 'about', label: 'Why Naka’s Best' },
    { id: 'account', label: 'My Account' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-emerald-900/95 backdrop-blur-md text-white border-b border-emerald-800 shadow-md">
      {/* Top Utility Ribbon */}
      <div className="bg-emerald-950 px-4 py-1.5 text-xs border-b border-emerald-800/60 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-emerald-200 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            Uganda Bio-Economy Certified • B.E.S.T Technologies Ltd
          </span>
          <span className="hidden md:inline text-emerald-400">•</span>
          <span className="hidden md:inline text-emerald-300">
            Hotline: <strong className="text-white">+256 702 119 883</strong> (Kawempe Industrial Zone, Kampala)
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Google Auth status */}
          {firebaseUser ? (
            <div className="flex items-center gap-1.5 bg-emerald-900/80 px-2 py-0.5 rounded border border-emerald-700">
              <span className="text-[11px] text-amber-300 font-medium truncate max-w-[120px]">
                {firebaseUser.displayName || firebaseUser.email}
              </span>
              <button
                onClick={() => logOut()}
                title="Sign Out"
                className="text-emerald-300 hover:text-white ml-1 cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => signInWithGoogle()}
              className="flex items-center gap-1 bg-amber-500 hover:bg-amber-400 text-emerald-950 px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer transition-colors"
            >
              <LogIn className="w-3 h-3" />
              <span>Google Sign In</span>
            </button>
          )}

          {/* Offline/Online Cloud Sync Indicator */}
          <div className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium ${isOffline ? 'bg-rose-900 text-rose-200' : 'bg-emerald-800 text-emerald-200'}`}>
            {isOffline ? <WifiOff className="w-3 h-3 text-rose-400" /> : <Wifi className="w-3 h-3 text-emerald-400" />}
            <span className="hidden sm:inline">{isOffline ? 'Offline Mode' : 'Cloud Sync Live'}</span>
          </div>

          {/* Role Switcher Pill */}
          <div className="flex items-center gap-1 bg-emerald-900 rounded-md p-0.5 border border-emerald-700">
            <span className="text-[11px] text-emerald-300 font-medium px-1.5 hidden sm:inline">Role:</span>
            <select
              value={currentRole}
              onChange={(e) => onRoleChange(e.target.value as UserRole)}
              className="bg-emerald-800 text-white text-xs font-semibold rounded px-2 py-0.5 border-none focus:ring-1 focus:ring-amber-400 cursor-pointer outline-none"
            >
              <option value="CUSTOMER">Customer E-Commerce</option>
              <option value="OWNER">Owner Super ERP</option>
              <option value="FINANCE">Finance & P&L</option>
              <option value="PRODUCTION">Production Manager</option>
              <option value="DELIVERY">Delivery Driver View</option>
              <option value="DISTRIBUTOR">Distributor Wholesale</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => onTabChange(currentRole === 'CUSTOMER' ? 'store' : 'dashboard')}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-200 flex items-center justify-center shadow-lg shadow-amber-500/20 text-emerald-950 group-hover:scale-105 transition-transform">
              <Flame className="w-6 h-6 fill-emerald-950 text-emerald-950 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight text-white flex items-center gap-1">
                  NAKA'S <span className="text-amber-400">BEST</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 bg-amber-500 text-emerald-950 rounded">
                  Premium
                </span>
              </div>
              <p className="text-[11px] text-emerald-300 font-medium tracking-tight hidden sm:block">
                Clean Bio-Briquettes • Smokeless • 2× Longer Burn
              </p>
            </div>
          </div>

          {/* Navigation Links for Customer Store */}
          {currentRole === 'CUSTOMER' && (
            <nav className="hidden md:flex items-center space-x-1">
              {customerNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center ${
                    activeTab === item.id
                      ? 'bg-emerald-800 text-amber-300 font-semibold shadow-inner'
                      : 'text-emerald-100 hover:bg-emerald-800/60 hover:text-white'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </nav>
          )}

          {/* Role Status Tag when on Admin / Staff modes */}
          {currentRole !== 'CUSTOMER' && (
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-emerald-950/80 rounded-lg border border-emerald-700/60">
              <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider ${roleLabels[currentRole].color} flex items-center gap-1`}>
                {roleLabels[currentRole].icon}
                {roleLabels[currentRole].label}
              </span>
              <span className="text-xs text-emerald-300">Live Management Mode</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Gemini AI Advisor Pill Button */}
            <button
              onClick={onOpenAiAdvisor}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-emerald-950 font-bold text-xs sm:text-sm shadow-md transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-emerald-950" />
              <span>Naka AI Advisor</span>
            </button>

            {/* Notification Bell */}
            <button
              onClick={onOpenNotifications}
              className="relative p-2 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800/80 transition-colors"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-amber-500 text-emerald-950 font-extrabold text-[10px] rounded-full flex items-center justify-center animate-bounce">
                  {unreadNotificationCount}
                </span>
              )}
            </button>

            {/* Cart Button (Always visible on Customer mode) */}
            {currentRole === 'CUSTOMER' && (
              <button
                onClick={onOpenCart}
                className="relative flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-medium text-sm transition-all border border-emerald-700 shadow-sm"
              >
                <ShoppingCart className="w-5 h-5 text-amber-300" />
                <span className="hidden sm:inline">Cart</span>
                {cartCount > 0 && (
                  <span className="px-1.5 py-0.5 bg-amber-400 text-emerald-950 font-black text-xs rounded-full min-w-[20px] text-center">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {/* Mobile Hamburger Menu */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-emerald-950 border-b border-emerald-800 px-4 pt-2 pb-4 space-y-1">
          {currentRole === 'CUSTOMER' ? (
            customerNavItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onTabChange(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium flex items-center ${
                  activeTab === item.id ? 'bg-emerald-800 text-amber-300 font-bold' : 'text-emerald-100 hover:bg-emerald-900'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))
          ) : (
            <div className="p-2 text-sm text-emerald-200">
              Active Mode: <strong className="text-white">{roleLabels[currentRole].label}</strong>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
