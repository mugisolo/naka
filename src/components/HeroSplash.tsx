import React, { useState, useEffect } from 'react';
import { 
  Flame, 
  ShieldCheck, 
  Clock, 
  TreePine, 
  Sparkles, 
  ArrowRight, 
  Calculator, 
  MapPin, 
  CheckCircle2,
  Package,
  ShoppingBag,
  HelpCircle,
  PhoneCall,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Percent
} from 'lucide-react';
import { Promotion } from '../types';

interface HeroSplashProps {
  onOrderNow?: () => void;
  onExploreClick?: () => void;
  onOpenCalculator?: () => void;
  onCalculateSavingsClick?: () => void;
  onFindDistributors?: () => void;
  onNavigateToTab?: (tab: string) => void;
  promotions?: Promotion[];
}

export const HeroSplash: React.FC<HeroSplashProps> = ({
  onOrderNow,
  onExploreClick,
  onOpenCalculator,
  onCalculateSavingsClick,
  onFindDistributors,
  onNavigateToTab = (_tab: string) => {},
  promotions = [],
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleOrder = onOrderNow || onExploreClick || (() => {
    const el = document.getElementById('products-catalog');
    el?.scrollIntoView({ behavior: 'smooth' });
  });

  const handleCalculator = onOpenCalculator || onCalculateSavingsClick || (() => onNavigateToTab('calculator'));
  const handleDistributors = onFindDistributors || (() => onNavigateToTab('distributors'));

  const slides = [
    {
      title: "Stop Burning Your Money.",
      highlight: "Cook Smarter with Naka's Best.",
      desc: "Engineered from compressed agro-waste (coffee husks & sawdust). Burns 2× longer than traditional charcoal, delivers steady smokeless heat, and cuts cooking costs by up to 50%.",
      image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80",
      badge: "🌿 100% Eco-Friendly & Smokeless",
      cta: "Order Now",
      action: handleOrder,
    },
    {
      title: "Catering & Boarding Schools.",
      highlight: "Heavy-Duty 70kg & 50kg Sacks.",
      desc: "High calorific value (>4,500 kcal/kg) designed for long boiling of beans, posho, and stews with zero black pot soot and minimal ash residue.",
      image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80",
      badge: "⚡ 6 - 10 Hours Continuous Heat",
      cta: "View Commercial Sacks",
      action: () => onNavigateToTab('store'),
    },
    {
      title: "Instant Depot Distribution.",
      highlight: "Depots Across Kampala & Wakiso.",
      desc: "Pick up sacks locally or request rapid Boda & Canter truck delivery with MTN MoMo, Airtel Money, or Cash on Delivery.",
      image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1000&q=80",
      badge: "📍 45+ Active Stock Points",
      cta: "Find Nearest Seller",
      action: handleDistributors,
    },
  ];

  // Auto-play carousel every 6s
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="relative overflow-hidden bg-[#0D3B10] text-white">
      {/* Background Subtle Bio-Texture */}
      <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#4CAF50_1px,transparent_1px)] [background-size:20px_20px]" />

      {/* Main Hero Slider */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-8 sm:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Carousel Info */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6 text-center lg:text-left z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B5E20] border border-[#4CAF50]/40 text-xs font-semibold text-[#FFD54F]">
              <Flame className="w-3.5 h-3.5 text-[#FFB300] fill-[#FFB300]" />
              <span>{slides[currentSlide].badge}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.15]">
              {slides[currentSlide].title}{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFB300] via-[#FFD54F] to-[#FFB300]">
                {slides[currentSlide].highlight}
              </span>
            </h1>

            <p className="text-sm sm:text-base text-emerald-100/90 max-w-2xl leading-relaxed mx-auto lg:mx-0">
              {slides[currentSlide].desc}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <button
                onClick={slides[currentSlide].action}
                className="px-6 py-3.5 rounded-md bg-[#FFB300] hover:bg-[#FFD54F] text-[#3E2723] font-bold text-sm sm:text-base shadow-lg shadow-black/20 flex items-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
              >
                <span>{slides[currentSlide].cta}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={handleCalculator}
                className="px-5 py-3.5 rounded-md bg-[#1B5E20] hover:bg-[#4CAF50]/80 text-white font-semibold text-sm border border-[#4CAF50]/60 flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Calculator className="w-4 h-4 text-[#FFD54F]" />
                <span>Savings Calculator</span>
              </button>
            </div>

            {/* Carousel Navigation Dots & Controls */}
            <div className="flex items-center justify-center lg:justify-start gap-3 pt-2">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-2 rounded-full transition-all ${
                    currentSlide === idx ? 'w-8 bg-[#FFB300]' : 'w-2 bg-emerald-800 hover:bg-emerald-700'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
              <div className="flex items-center gap-1 ml-4 text-emerald-300">
                <button
                  onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
                  className="p-1 rounded hover:bg-emerald-800"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
                  className="p-1 rounded hover:bg-emerald-800"
                  aria-label="Next slide"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Featured Visual */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border-2 border-[#4CAF50]/40 bg-[#1B5E20]">
              <div className="aspect-[4/3] w-full relative">
                <img
                  src={slides[currentSlide].image}
                  alt="Naka's Best Premium Briquettes in Uganda"
                  className="w-full h-full object-cover transition-opacity duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D3B10] via-transparent to-transparent opacity-80" />
                
                <div className="absolute bottom-4 left-4 right-4 text-left">
                  <span className="bg-[#FFB300] text-[#3E2723] text-xs font-black uppercase px-2.5 py-1 rounded shadow">
                    Top Verified Bio-Fuel
                  </span>
                  <h3 className="text-lg font-bold text-white mt-1.5">
                    100% Compressed Biomass Briquettes
                  </h3>
                  <p className="text-xs text-emerald-200 font-mono-data">
                    Calorific Value: ~4,600 kcal/kg | Moisture: &lt;8%
                  </p>
                </div>
              </div>

              {/* Instant Spec Ribbon */}
              <div className="p-3 bg-[#0D3B10]/90 grid grid-cols-3 divide-x divide-emerald-800 text-center text-xs">
                <div>
                  <p className="text-[#FFD54F] font-bold font-mono-data">4-10 Hrs</p>
                  <p className="text-[11px] text-emerald-300">Burn Duration</p>
                </div>
                <div>
                  <p className="text-[#4CAF50] font-bold">0% Smoke</p>
                  <p className="text-[11px] text-emerald-300">Clean Cooking</p>
                </div>
                <div>
                  <p className="text-[#FFB300] font-bold">50% ROI</p>
                  <p className="text-[11px] text-emerald-300">Fuel Savings</p>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Current Prices Marquee Banner (Section A2) */}
        <div className="mt-8 bg-[#1B5E20] border border-[#4CAF50]/50 rounded-lg p-3 text-center shadow-md flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-white">
            <span className="bg-[#FFB300] text-[#3E2723] text-[10px] font-black uppercase px-2 py-0.5 rounded">
              Current Depot Rates
            </span>
            <span className="font-mono-data">
              20kg @ UGX 35,000 | 50kg @ UGX 80,000 | 70kg @ UGX 110,000
            </span>
          </div>
          <button
            onClick={handleOrder}
            className="text-xs font-bold text-[#FFD54F] hover:text-white underline flex items-center gap-1 cursor-pointer"
          >
            <span>Instant Mobile Checkout</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Quick Actions 2x3 Grid (Section A2) */}
        <div className="mt-6">
          <p className="text-xs uppercase tracking-wider font-bold text-emerald-300 mb-3 text-center lg:text-left">
            Quick Navigation & Services
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { id: 'store', label: 'Our Products', icon: <Package className="w-6 h-6 text-[#FFB300]" />, action: () => onNavigateToTab('store') },
              { id: 'about', label: "Why Naka's Best", icon: <TreePine className="w-6 h-6 text-[#4CAF50]" />, action: () => onNavigateToTab('about') },
              { id: 'distributors', label: 'Find Distributor', icon: <MapPin className="w-6 h-6 text-[#FFD54F]" />, action: handleDistributors },
              { id: 'calculator', label: 'ROI Calculator', icon: <Calculator className="w-6 h-6 text-[#4CAF50]" />, action: handleCalculator },
              { id: 'tracker', label: 'My Orders', icon: <ShoppingBag className="w-6 h-6 text-[#FFB300]" />, action: () => onNavigateToTab('tracker') },
              { id: 'contact', label: 'Contact Us', icon: <PhoneCall className="w-6 h-6 text-emerald-300" />, action: () => onNavigateToTab('contact') },
            ].map((btn) => (
              <button
                key={btn.id}
                onClick={btn.action}
                className="bg-[#1B5E20]/60 hover:bg-[#1B5E20] border border-emerald-700/60 hover:border-[#4CAF50] p-3 rounded-lg flex flex-col items-center justify-center gap-1.5 transition-all hover:scale-105 active:scale-95 text-center cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-full bg-[#0D3B10] flex items-center justify-center group-hover:bg-[#1B5E20] transition-colors">
                  {btn.icon}
                </div>
                <span className="text-xs font-semibold text-white tracking-tight">
                  {btn.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Promotions Section (Section A2) */}
        {(promotions || []).length > 0 && (
          <div className="mt-6 bg-gradient-to-r from-amber-600/30 via-emerald-800/40 to-amber-600/30 border border-[#FFB300]/40 rounded-lg p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <div className="w-10 h-10 rounded-full bg-[#FFB300] text-[#3E2723] flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5 fill-current" />
              </div>
              <div>
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <span className="text-sm font-black text-[#FFD54F] uppercase">🔥 Commercial Wholesale Bonus</span>
                  <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">Limited Time</span>
                </div>
                <p className="text-xs text-emerald-100 mt-0.5">
                  Buy 5 sacks of 50kg or 70kg and get free local delivery in Kampala + 1 free Eco-Burn stove adapter!
                </p>
              </div>
            </div>
            <button
              onClick={handleOrder}
              className="px-4 py-2 bg-[#FFB300] hover:bg-[#FFD54F] text-[#3E2723] font-bold text-xs rounded-md shadow uppercase tracking-wider shrink-0 cursor-pointer"
            >
              Shop Wholesale
            </button>
          </div>
        )}

        {/* Trust Badges Ribbon (Section A2) */}
        <div className="mt-8 pt-6 border-t border-emerald-800/80 flex items-center justify-around flex-wrap gap-4 text-xs font-medium text-emerald-200">
          <div className="flex items-center gap-1.5">
            <TreePine className="w-4 h-4 text-[#4CAF50]" />
            <span>🌿 100% Eco-Friendly</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#FFB300]" />
            <span>⏱️ 2× Longer Burning</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Percent className="w-4 h-4 text-[#4CAF50]" />
            <span>💰 Save up to 50%</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#FFD54F]" />
            <span>🏭 Made in Uganda (UNBS Certified)</span>
          </div>
        </div>

      </div>
    </div>
  );
};
