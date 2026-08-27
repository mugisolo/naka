import React, { useState } from 'react';
import { Calculator, Sparkles, TreePine, Flame, TrendingDown, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Product } from '../types';

interface SavingsCalculatorProps {
  products?: Product[];
  onAddToCart?: ((product: Product, quantity: number) => void) | ((productId: string, quantity: number) => void);
  onOpenStore?: () => void;
}

export const SavingsCalculator: React.FC<SavingsCalculatorProps> = ({
  products = [],
  onAddToCart,
  onOpenStore = () => {},
}) => {
  const [userType, setUserType] = useState<'HOUSEHOLD' | 'RESTAURANT' | 'SCHOOL'>('HOUSEHOLD');
  const [monthlySpend, setMonthlySpend] = useState<number>(120000); // UGX
  const [bagsOfCharcoal, setBagsOfCharcoal] = useState<number>(2);

  // Naka's Best burns 2x longer with higher energy density -> ~46-52% cost savings
  const nakaMonthlyCost = Math.round(monthlySpend * 0.52);
  const monthlySavings = monthlySpend - nakaMonthlyCost;
  const annualSavings = monthlySavings * 12;
  const treesSavedPerYear = Math.max(1, Math.round((monthlySpend / 80000) * 2.4));

  const safeProducts = (products && products.length > 0) ? products : ([
    {
      id: 'prod-20kg',
      name: "20kg Naka's Best Bio-Briquettes",
      weightKg: 20,
      price: 35000,
      category: 'BRIQUETTE_20KG',
      burningTime: '4 - 5 Hours',
      stockQuantity: 120,
      lowStockLevel: 20,
      description: 'Standard household sack.',
      benefits: ['0% Smoke', 'Long burning'],
      images: ['https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80'],
      isActive: true,
    },
    {
      id: 'prod-50kg',
      name: "50kg Naka's Best Catering Sack",
      weightKg: 50,
      price: 80000,
      category: 'BRIQUETTE_50KG',
      burningTime: '6 - 8 Hours',
      stockQuantity: 85,
      lowStockLevel: 15,
      description: 'Heavy duty commercial sack.',
      benefits: ['High calorific heat', 'Saves 50% vs charcoal'],
      images: ['https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80'],
      isActive: true,
    },
    {
      id: 'prod-70kg',
      name: "70kg Jumbo Institutional Briquette Sack",
      weightKg: 70,
      price: 110000,
      category: 'BRIQUETTE_70KG',
      burningTime: '8 - 10 Hours',
      stockQuantity: 40,
      lowStockLevel: 10,
      description: 'Large institutional fuel sack.',
      benefits: ['Lowest cost per kg', 'Boiler safe'],
      images: ['https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80'],
      isActive: true,
    },
  ] as unknown as Product[]);

  // Determine recommended product
  let recommendedProduct = safeProducts.find((p) => p && p.weightKg === 20) || safeProducts[0];
  let recommendedQty = Math.max(1, Math.ceil(nakaMonthlyCost / 35000));

  if (userType === 'RESTAURANT') {
    recommendedProduct = safeProducts.find((p) => p && p.weightKg === 50) || recommendedProduct;
    recommendedQty = Math.max(1, Math.ceil(nakaMonthlyCost / 80000));
  } else if (userType === 'SCHOOL') {
    recommendedProduct = safeProducts.find((p) => p && p.weightKg === 70) || recommendedProduct;
    recommendedQty = Math.max(1, Math.ceil(nakaMonthlyCost / 110000));
  }

  const handleOrderRecommended = () => {
    if (recommendedProduct && onAddToCart) {
      // Handle both product object and productId callback signatures safely
      (onAddToCart as any)(recommendedProduct, recommendedQty);
    }
  };

  return (
    <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto" id="roi-calculator">
      <div className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-950 rounded-3xl p-6 sm:p-10 text-white shadow-2xl border border-emerald-800 relative overflow-hidden">
        {/* Decorative background circle */}
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Title Header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold mb-2 border border-amber-500/30">
            <Calculator className="w-3.5 h-3.5 text-amber-400" />
            <span>Energy & Financial ROI Calculator</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            How Much Will You Save with Naka’s Best?
          </h2>
          <p className="text-xs sm:text-sm text-emerald-200 mt-2">
            Calculate your exact monthly and annual savings in Uganda Shillings (UGX) compared to traditional charcoal or firewood.
          </p>
        </div>

        {/* User Type Selector */}
        <div className="flex justify-center mb-8">
          <div className="grid grid-cols-3 gap-2 bg-emerald-900/90 p-1.5 rounded-2xl border border-emerald-700/80 max-w-md w-full">
            {[
              { id: 'HOUSEHOLD', label: 'Household (1-8 people)', defaultSpend: 90000 },
              { id: 'RESTAURANT', label: 'Hotel / Restaurant', defaultSpend: 450000 },
              { id: 'SCHOOL', label: 'School / Institution', defaultSpend: 1500000 },
            ].map((type) => (
              <button
                key={type.id}
                onClick={() => {
                  setUserType(type.id as any);
                  setMonthlySpend(type.defaultSpend);
                }}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-all text-center ${
                  userType === type.id
                    ? 'bg-amber-500 text-emerald-950 shadow-md font-extrabold'
                    : 'text-emerald-200 hover:text-white hover:bg-emerald-800'
                }`}
              >
                {type.label.split('(')[0]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Slider Controls */}
          <div className="lg:col-span-6 space-y-6 bg-emerald-900/60 border border-emerald-700/70 p-6 rounded-2xl">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Current Monthly Charcoal Budget:
                </label>
                <span className="text-lg font-black text-amber-300">
                  {monthlySpend.toLocaleString()} UGX
                </span>
              </div>
              <input
                type="range"
                min={userType === 'HOUSEHOLD' ? 30000 : userType === 'RESTAURANT' ? 150000 : 500000}
                max={userType === 'HOUSEHOLD' ? 300000 : userType === 'RESTAURANT' ? 2000000 : 8000000}
                step={userType === 'HOUSEHOLD' ? 5000 : 25000}
                value={monthlySpend}
                onChange={(e) => setMonthlySpend(Number(e.target.value))}
                className="w-full h-2.5 bg-emerald-950 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
              <div className="flex justify-between text-[11px] text-emerald-400 mt-1">
                <span>Low Usage</span>
                <span>Average</span>
                <span>Heavy Cooking</span>
              </div>
            </div>

            {/* Quick Spend Buttons */}
            <div>
              <p className="text-xs text-emerald-300 font-semibold mb-2">Quick Presets:</p>
              <div className="flex flex-wrap gap-2">
                {(userType === 'HOUSEHOLD'
                  ? [50000, 100000, 150000, 200000]
                  : userType === 'RESTAURANT'
                  ? [300000, 500000, 800000, 1200000]
                  : [1000000, 2000000, 3500000, 5000000]
                ).map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setMonthlySpend(preset)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors ${
                      monthlySpend === preset
                        ? 'bg-amber-400 text-emerald-950 border-amber-400'
                        : 'bg-emerald-950/60 text-emerald-200 border-emerald-700 hover:bg-emerald-800'
                    }`}
                  >
                    {(preset / 1000).toLocaleString()}k UGX
                  </button>
                ))}
              </div>
            </div>

            {/* Efficiency Factor Explainer */}
            <div className="bg-emerald-950/80 p-3.5 rounded-xl border border-emerald-800 text-xs text-emerald-200 space-y-1">
              <div className="flex items-center gap-1.5 text-amber-300 font-bold">
                <Flame className="w-4 h-4 text-amber-400" />
                <span>Why You Save 48%:</span>
              </div>
              <p className="text-[11px] leading-relaxed text-emerald-300">
                Lump charcoal burns in 1.5 - 2 hours with massive heat loss in smoke and crumbling dust. 
                Naka's Best compressed bio-briquettes maintain solid embers for <strong>4 - 10 hours</strong> with 96% thermal efficiency.
              </p>
            </div>
          </div>

          {/* Computed Savings Results Card */}
          <div className="lg:col-span-6 bg-gradient-to-b from-amber-500 to-amber-600 rounded-2xl p-6 text-emerald-950 shadow-2xl flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center justify-between border-b border-amber-600/60 pb-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-900">Your Estimated Savings</p>
                  <h3 className="text-3xl sm:text-4xl font-black text-emerald-950 mt-0.5">
                    {monthlySavings.toLocaleString()} <span className="text-base font-bold">UGX / Month</span>
                  </h3>
                </div>
                <div className="bg-emerald-950 text-amber-300 text-xs font-black px-3 py-1.5 rounded-xl">
                  SAVE 48%
                </div>
              </div>

              {/* Breakdown Grid */}
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="bg-amber-400/80 p-3 rounded-xl">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-950">Annual Cash Saved</p>
                  <p className="text-lg font-black text-emerald-950">{annualSavings.toLocaleString()} UGX</p>
                  <p className="text-[10px] text-emerald-900 font-medium">12-Month Accumulation</p>
                </div>

                <div className="bg-amber-400/80 p-3 rounded-xl">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-950">Tree Conservation</p>
                  <p className="text-lg font-black text-emerald-950 flex items-center gap-1">
                    <TreePine className="w-4 h-4 text-emerald-900" />
                    {treesSavedPerYear} Mature Trees
                  </p>
                  <p className="text-[10px] text-emerald-900 font-medium">Protected per year</p>
                </div>
              </div>

              {/* Recommended Pack */}
              {recommendedProduct && (
                <div className="mt-4 bg-emerald-950 text-white p-3.5 rounded-xl flex items-center justify-between">
                  <div className="text-left">
                    <p className="text-[10px] text-amber-300 font-bold uppercase tracking-wider">Recommended Monthly Order:</p>
                    <p className="text-sm font-extrabold text-white">
                      {recommendedQty} × {recommendedProduct.name}
                    </p>
                    <p className="text-xs text-emerald-300">
                      Total: {(recommendedQty * recommendedProduct.price).toLocaleString()} UGX
                    </p>
                  </div>
                  <button
                    onClick={handleOrderRecommended}
                    className="px-3 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black text-xs shadow cursor-pointer shrink-0 ml-2"
                  >
                    Add to Cart
                  </button>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-amber-600/40 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-950">
                <CheckCircle2 className="w-4 h-4 text-emerald-900" />
                <span>Zero Smoke • Fast Delivery</span>
              </div>
              <button
                onClick={onOpenStore}
                className="text-xs font-extrabold text-emerald-950 underline hover:text-emerald-900 cursor-pointer"
              >
                Browse All Packs →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
