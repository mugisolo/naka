import React, { useState, useEffect } from 'react';
import { initialBusinessState } from './data/initialData';
import { BusinessState, CartItem, Product, UserRole, Order, Review } from './types';
import { testFirestoreConnection } from './lib/firebase';
import { initializeFirestoreData, subscribeToCollection, addFirestoreDoc, updateFirestoreDoc, COLLECTIONS } from './lib/firestoreService';
import { Navbar } from './components/Navbar';
import { HeroSplash } from './components/HeroSplash';
import { ProductCatalog } from './components/ProductCatalog';
import { SavingsCalculator } from './components/SavingsCalculator';
import { DistributorMap } from './components/DistributorMap';
import { CartDrawer } from './components/CartDrawer';
import { OrderTracker } from './components/OrderTracker';
import { CustomerAccount } from './components/CustomerAccount';
import { StaticPages } from './components/StaticPages';
import { OwnerDashboard } from './components/OwnerDashboard';
import { RoleDashboards } from './components/RoleDashboards';
import { AiAdvisorModal } from './components/AiAdvisorModal';
import { 
  Flame, 
  TreePine, 
  ShieldCheck, 
  Phone, 
  Mail, 
  MapPin, 
  Sparkles, 
  Heart,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

export default function App() {
  // Master state
  const [state, setState] = useState<BusinessState>(() => {
    const saved = localStorage.getItem('nakas_best_state');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return initialBusinessState;
      }
    }
    return initialBusinessState;
  });

  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  // Firestore initialization & real-time synchronization
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Test connection on boot as mandated by SKILL.md
    testFirestoreConnection().then((connected) => {
      if (connected) {
        initializeFirestoreData();
      }
    });

    // Real-time Firestore subscribers
    const unsubs: (() => void)[] = [];
    try {
      unsubs.push(
        subscribeToCollection<Product>(COLLECTIONS.PRODUCTS, (products) => {
          if (products && products.length > 0) {
            setState((prev) => ({ ...prev, products }));
          }
        })
      );
      unsubs.push(
        subscribeToCollection<Order>(COLLECTIONS.ORDERS, (orders) => {
          if (orders && orders.length > 0) {
            setState((prev) => ({ ...prev, orders }));
          }
        })
      );
      unsubs.push(
        subscribeToCollection<Review>(COLLECTIONS.REVIEWS, (reviews) => {
          if (reviews && reviews.length > 0) {
            setState((prev) => ({ ...prev, reviews }));
          }
        })
      );
    } catch (err) {
      console.warn('Subscription warning (using fallback cache):', err);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsubs.forEach((u) => u());
    };
  }, []);

  // Local storage persistence
  useEffect(() => {
    localStorage.setItem('nakas_best_state', JSON.stringify(state));
  }, [state]);

  // Current active view and role
  const [currentRole, setCurrentRole] = useState<UserRole>('CUSTOMER');
  const [activeView, setActiveView] = useState<
    'store' | 'calculator' | 'distributors' | 'tracker' | 'account' | 'why' | 'about' | 'contact' | 'erp'
  >('store');

  // Shopping cart state
  const [cart, setCart] = useState<CartItem[]>(() => {
    const savedCart = localStorage.getItem('nakas_best_cart');
    if (savedCart) {
      try {
        return JSON.parse(savedCart);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('nakas_best_cart', JSON.stringify(cart));
  }, [cart]);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAiAdvisorOpen, setIsAiAdvisorOpen] = useState(false);

  // Cart operations
  const handleAddToCart = (product: Product, quantity = 1) => {
    if (!product) return;
    setCart((prev) => {
      const safePrev = prev || [];
      const existing = safePrev.find((item) => item && item.product && item.product.id === product.id);
      if (existing) {
        return safePrev.map((item) =>
          item.product && item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...safePrev, { product, quantity }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      (prev || [])
        .map((item) => {
          if (item && item.product && item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => (prev || []).filter((item) => item && item.product && item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // Order Placement (from Cart Checkout)
  const handleCreateOrder = async (orderData: any) => {
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `NB-ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: 'usr-customer-1',
      customerName: orderData.customerName,
      customerPhone: orderData.customerPhone,
      customerEmail: orderData.customerEmail,
      deliveryAddress: orderData.deliveryAddress,
      items: (orderData.items || []).map((it: any) => {
        const prod = (state.products || []).find((p) => p && p.id === it.productId);
        return {
          id: `item-${Date.now()}-${Math.random()}`,
          productId: it.productId,
          productName: prod?.name || 'Bio-Briquettes Sack',
          quantity: it.quantity,
          unitPrice: prod?.price || 80000,
          totalPrice: (prod?.price || 80000) * it.quantity,
          weightKg: prod?.weightKg || 50,
        };
      }),
      subtotal: (orderData.items || []).reduce((a: number, b: any) => a + (b.price || 80000) * b.quantity, 0),
      deliveryFee: 15000,
      discount: 0,
      total: (orderData.items || []).reduce((a: number, b: any) => a + (b.price || 80000) * b.quantity, 0) + 15000,
      paymentStatus: 'PAID',
      paymentMethod: orderData.paymentMethod,
      paymentRef: `FLW-MOMO-${Math.floor(100000 + Math.random() * 900000)}`,
      status: 'CONFIRMED',
      assignedDriver: 'Musa Kirumira',
      driverPhone: '+256 774 551 229',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Save to Firestore
    try {
      await addFirestoreDoc(COLLECTIONS.ORDERS, newOrder);
    } catch (e) {
      console.warn('Firestore write fallback to local state:', e);
    }

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...(prev.orders || [])],
      products: (prev.products || []).map((p) => {
        const ordItem = (newOrder.items || []).find((i) => i && i.productId === p.id);
        if (ordItem) {
          return { ...p, stockQuantity: Math.max(0, p.stockQuantity - ordItem.quantity) };
        }
        return p;
      }),
    }));

    handleClearCart();
    setIsCartOpen(false);
    setActiveView('tracker');
  };

  // Re-order from Account
  const handleReorder = (order: Order) => {
    if (!order || !order.items) return;
    order.items.forEach((it) => {
      const prod = (state.products || []).find((p) => p && p.id === it.productId);
      if (prod) {
        handleAddToCart(prod, it.quantity);
      }
    });
    setIsCartOpen(true);
  };

  // Submit Verified Review
  const handleSubmitReview = async (reviewData: Partial<Review>) => {
    const newRev: Review = {
      id: `rev-${Date.now()}`,
      userId: 'usr-customer-1',
      productId: reviewData.productId || 'prod-20kg',
      userName: reviewData.userName || 'Customer',
      rating: reviewData.rating || 5,
      comment: reviewData.comment || 'Excellent burn time.',
      photos: [],
      isApproved: true,
      verifiedPurchase: true,
      createdAt: new Date().toISOString(),
    };

    try {
      await addFirestoreDoc(COLLECTIONS.REVIEWS, newRev);
    } catch (e) {
      console.warn('Firestore review write fallback:', e);
    }

    setState((prev) => ({ ...prev, reviews: [newRev, ...(prev.reviews || [])] }));
  };

  // Adjust Product Stock
  const handleAdjustProductStock = async (id: string, delta: number, reason: string) => {
    const prod = (state.products || []).find((p) => p && p.id === id);
    if (!prod) return;
    const newQty = Math.max(0, prod.stockQuantity + delta);

    try {
      await updateFirestoreDoc(COLLECTIONS.PRODUCTS, id, { stockQuantity: newQty, updatedAt: new Date().toISOString() });
    } catch (e) {
      console.warn('Firestore stock update fallback:', e);
    }

    setState((prev) => ({
      ...prev,
      products: (prev.products || []).map((p) => (p.id === id ? { ...p, stockQuantity: newQty } : p)),
    }));
  };

  // Purchase Raw Materials
  const handlePurchaseRawMaterial = async (
    materialId: string,
    quantity: number,
    costPerUnit: number,
    supplierId: string,
    notes: string
  ) => {
    const raw = (state.rawMaterials || []).find((rm) => rm && rm.id === materialId);
    if (!raw) return;
    const updatedRaw = {
      ...raw,
      quantityInStock: raw.quantityInStock + quantity,
      totalCost: raw.totalCost + quantity * costPerUnit,
      updatedAt: new Date().toISOString(),
    };

    const newExp = {
      id: `exp-${Date.now()}`,
      category: 'RAW_MATERIALS' as const,
      description: `Restock ${raw.name}: ${quantity} ${raw.unit} from ${supplierId}`,
      amount: quantity * costPerUnit,
      paymentMethod: 'MOBILE_MONEY_MTN' as const,
      date: new Date().toISOString(),
      enteredBy: 'Owner',
      createdAt: new Date().toISOString(),
    };

    try {
      await updateFirestoreDoc(COLLECTIONS.RAW_MATERIALS, materialId, updatedRaw);
      await addFirestoreDoc(COLLECTIONS.EXPENSES, newExp);
    } catch (e) {
      console.warn('Firestore purchase update fallback:', e);
    }

    setState((prev) => ({
      ...prev,
      rawMaterials: (prev.rawMaterials || []).map((rm) => (rm.id === materialId ? updatedRaw : rm)),
      expenses: [newExp, ...(prev.expenses || [])],
    }));
  };

  // Create Production Batch
  const handleCreateProductionBatch = async (batchData: any) => {
    const fallbackBatch = {
      id: `batch-${Date.now()}`,
      batchNumber: `NB-BAT-${Math.floor(100 + Math.random() * 900)}`,
      productId: batchData.productId,
      productName: (state.products || []).find((p) => p && p.id === batchData.productId)?.name || '50kg Briquettes',
      materialsUsed: batchData.materialsUsed,
      totalQuantity: batchData.totalQuantity,
      bagsProduced: batchData.bagsProduced,
      wasteQuantity: batchData.wasteQuantity,
      productionCost: batchData.laborCost + batchData.overheadCost,
      costPerBag: Math.round((batchData.laborCost + batchData.overheadCost) / batchData.bagsProduced),
      laborCost: batchData.laborCost,
      overheadCost: batchData.overheadCost,
      productionDate: new Date().toISOString(),
      teamMembers: batchData.teamMembers,
      machineUsed: batchData.machineUsed,
      notes: batchData.notes,
      createdAt: new Date().toISOString(),
    };

    try {
      await addFirestoreDoc(COLLECTIONS.PRODUCTION_BATCHES, fallbackBatch);
    } catch (e) {
      console.warn('Firestore batch save fallback:', e);
    }

    setState((prev) => ({
      ...prev,
      productionBatches: [fallbackBatch, ...prev.productionBatches],
      products: prev.products.map((p) =>
        p.id === batchData.productId
          ? { ...p, stockQuantity: p.stockQuantity + Number(batchData.bagsProduced) }
          : p
      ),
    }));
  };

  // Update Order Status
  const handleUpdateOrderStatus = async (orderId: string, statusData: any) => {
    try {
      await updateFirestoreDoc(COLLECTIONS.ORDERS, orderId, { ...statusData, updatedAt: new Date().toISOString() });
    } catch (e) {
      console.warn('Firestore order status update fallback:', e);
    }

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, ...statusData } : o)),
    }));
  };

  // Create Expense
  const handleCreateExpense = async (expenseData: any) => {
    const fallbackExp = {
      id: `exp-${Date.now()}`,
      ...expenseData,
      createdAt: new Date().toISOString(),
    };

    try {
      await addFirestoreDoc(COLLECTIONS.EXPENSES, fallbackExp);
    } catch (e) {
      console.warn('Firestore expense create fallback:', e);
    }

    setState((prev) => ({ ...prev, expenses: [fallbackExp, ...prev.expenses] }));
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col selection:bg-amber-400 selection:text-emerald-950">
      {/* Top Navbar */}
      <Navbar
        currentRole={currentRole}
        activeTab={activeView}
        cartCount={cart.reduce((a, b) => a + b.quantity, 0)}
        onRoleChange={(role) => {
          setCurrentRole(role);
          if (role !== 'CUSTOMER') {
            setActiveView('erp');
          } else {
            setActiveView('store');
          }
        }}
        onTabChange={(view) => setActiveView(view as any)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAiAdvisor={() => setIsAiAdvisorOpen(true)}
        isOffline={isOffline}
      />

      {/* Main View Router */}
      <main className="flex-1">
        {currentRole === 'CUSTOMER' ? (
          <>
            {activeView === 'store' && (
              <>
                <HeroSplash
                  onOrderNow={() => {
                    const el = document.getElementById('products-catalog');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  onOpenCalculator={() => setActiveView('calculator')}
                  onFindDistributors={() => setActiveView('distributors')}
                  onNavigateToTab={(tab) => setActiveView(tab as any)}
                  promotions={state.promotions || []}
                />
                <ProductCatalog
                  products={state.products || []}
                  reviews={state.reviews || []}
                  onAddToCart={handleAddToCart}
                  onInstantOrder={(prod, qty) => {
                    handleAddToCart(prod, qty);
                    setIsCartOpen(true);
                  }}
                  onSubmitReview={handleSubmitReview}
                />
              </>
            )}

            {activeView === 'calculator' && (
              <SavingsCalculator
                products={state.products || []}
                onAddToCart={(prod, qty) => {
                  if (typeof prod === 'string') {
                    const p = (state.products || []).find((item) => item.id === prod) || (state.products && state.products[0]);
                    if (p) handleAddToCart(p, qty);
                  } else if (prod) {
                    handleAddToCart(prod, qty);
                  }
                }}
                onOpenStore={() => setActiveView('store')}
              />
            )}

            {activeView === 'distributors' && (
              <DistributorMap
                distributors={state.distributors || []}
                onRegisterDistributor={(formData) => {
                  alert('Thank you! Your distributor franchise application has been received.');
                }}
                onApplyDistributor={(formData) => {
                  alert('Thank you! Our regional franchise officer will contact you within 24 hours.');
                }}
              />
            )}

            {activeView === 'tracker' && <OrderTracker orders={state.orders || []} />}

            {activeView === 'account' && (
              <CustomerAccount
                orders={state.orders || []}
                products={state.products || []}
                onReorder={handleReorder}
                onSubmitReview={handleSubmitReview}
              />
            )}

            {(activeView === 'why' || activeView === 'about' || activeView === 'contact') && (
              <StaticPages
                activePage={activeView}
                onNavigateToStore={() => setActiveView('store')}
                onNavigateToCalculator={() => setActiveView('calculator')}
                onRequestSchoolDemo={(demo) => {
                  alert('Demo trial request recorded for your school.');
                }}
              />
            )}
          </>
        ) : (
          /* Staff & Owner ERP Views */
          <>
            {currentRole === 'OWNER' || currentRole === 'ADMIN' ? (
              <OwnerDashboard
                state={state}
                onUpdateProduct={(p) =>
                  setState((prev) => ({
                    ...prev,
                    products: prev.products.map((prod) => (prod.id === p.id ? p : prod)),
                  }))
                }
                onAdjustProductStock={handleAdjustProductStock}
                onPurchaseRawMaterial={handlePurchaseRawMaterial}
                onCreateProductionBatch={handleCreateProductionBatch}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onCreateExpense={handleCreateExpense}
                onCreateTaxRecord={(t) =>
                  setState((prev) => ({ ...prev, taxRecords: [t, ...prev.taxRecords] }))
                }
                onRegisterDistributor={(d) =>
                  setState((prev) => ({ ...prev, distributors: [d, ...prev.distributors] }))
                }
                onCreateSchool={(s) =>
                  setState((prev) => ({ ...prev, schools: [s, ...prev.schools] }))
                }
                onClockAttendance={(a) =>
                  setState((prev) => ({ ...prev, attendance: [a, ...prev.attendance] }))
                }
                onCreatePromotion={(pr) =>
                  setState((prev) => ({ ...prev, promotions: [pr, ...prev.promotions] }))
                }
                onResetState={() => setState(initialBusinessState)}
              />
            ) : (
              <RoleDashboards
                role={currentRole}
                state={state}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onCreateExpense={handleCreateExpense}
                onCreateProductionBatch={handleCreateProductionBatch}
                onPlaceWholesaleOrder={(orderData) => handleCreateOrder(orderData)}
              />
            )}
          </>
        )}
      </main>

      {/* Shopping Cart & Instant MoMo Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
        onCheckoutSubmit={handleCreateOrder}
      />

      {/* Gemini AI Multi-Turn Advisor & Grounding Modal */}
      <AiAdvisorModal
        isOpen={isAiAdvisorOpen}
        onClose={() => setIsAiAdvisorOpen(false)}
      />

      {/* Floating AI & Quick Order Action Button */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-2.5">
        <button
          onClick={() => setIsAiAdvisorOpen(true)}
          className="px-4 py-3 bg-gradient-to-r from-emerald-950 to-emerald-900 hover:from-emerald-900 hover:to-emerald-800 text-amber-300 font-extrabold text-xs sm:text-sm rounded-2xl shadow-2xl border border-amber-400/40 flex items-center gap-2 hover:scale-105 transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
          <span>Ask Naka AI Advisor</span>
        </button>
      </div>

      {/* Comprehensive Ugandan Clean Fuel Footer */}
      <footer className="bg-emerald-950 text-white border-t border-emerald-900 mt-16 pt-12 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Brand column */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500 flex items-center justify-center font-black text-emerald-950">
                  <Flame className="w-5 h-5 fill-emerald-950" />
                </div>
                <span className="font-extrabold text-base tracking-tight">NAKA'S BEST</span>
              </div>
              <p className="text-xs text-emerald-200 leading-relaxed">
                Uganda's certified bio-economy clean cooking fuel enterprise. Manufacturing smokeless, high-density briquettes to protect our forests and save families money.
              </p>
              <div className="flex items-center gap-2 text-xs text-amber-300 font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>UNBS Certified • 100% Agro-Waste</span>
              </div>
            </div>

            {/* Quick Links */}
            <div className="space-y-3 text-xs">
              <h4 className="font-extrabold text-amber-400 uppercase tracking-wider">Quick Navigation</h4>
              <ul className="space-y-2 text-emerald-200">
                <li>
                  <button onClick={() => setActiveView('store')} className="hover:text-amber-300">
                    Product Catalog & Sacks
                  </button>
                </li>
                <li>
                  <button onClick={() => setActiveView('calculator')} className="hover:text-amber-300">
                    Fuel Savings Calculator
                  </button>
                </li>
                <li>
                  <button onClick={() => setActiveView('distributors')} className="hover:text-amber-300">
                    Distributor Depot Locator
                  </button>
                </li>
                <li>
                  <button onClick={() => setActiveView('tracker')} className="hover:text-amber-300">
                    Live Dispatch & Order Tracker
                  </button>
                </li>
                <li>
                  <button onClick={() => setActiveView('why')} className="hover:text-amber-300">
                    Why Naka's Best Bio-Briquettes?
                  </button>
                </li>
              </ul>
            </div>

            {/* Business ERP & Staff Access */}
            <div className="space-y-3 text-xs">
              <h4 className="font-extrabold text-amber-400 uppercase tracking-wider">Business Management</h4>
              <ul className="space-y-2 text-emerald-200">
                <li>
                  <button
                    onClick={() => {
                      setCurrentRole('OWNER');
                      setActiveView('erp');
                    }}
                    className="hover:text-amber-300 font-semibold flex items-center gap-1"
                  >
                    <span>Owner ERP Dashboard</span>
                    <ChevronRight className="w-3 h-3 text-amber-400" />
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => {
                      setCurrentRole('DELIVERY');
                      setActiveView('erp');
                    }}
                    className="hover:text-amber-300"
                  >
                    Driver Delivery Console
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => {
                      setCurrentRole('DISTRIBUTOR');
                      setActiveView('erp');
                    }}
                    className="hover:text-amber-300"
                  >
                    Wholesale Franchise Portal
                  </button>
                </li>
                <li>
                  <button onClick={() => setIsAiAdvisorOpen(true)} className="hover:text-amber-300">
                    Gemini Search & Maps Grounding
                  </button>
                </li>
              </ul>
            </div>

            {/* Factory & Contact */}
            <div className="space-y-3 text-xs text-emerald-200">
              <h4 className="font-extrabold text-amber-400 uppercase tracking-wider">Contact & Dispatch HQ</h4>
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Plot 88 Bio-Energy Way, Kawempe Industrial Zone, Kampala, Uganda</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span>+256 702 119 883 / +256 774 220 914</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>bioeconomyst@gmail.com</span>
              </p>
            </div>
          </div>

          <div className="pt-8 border-t border-emerald-900/80 flex flex-col sm:flex-row items-center justify-between text-xs text-emerald-400 gap-4">
            <p>© {new Date().getFullYear()} Naka's Best Premium Briquettes • B.E.S.T Bio-Economy Technologies Ltd. All Rights Reserved.</p>
            <p className="flex items-center gap-1 text-emerald-300">
              <span>Made with</span>
              <Heart className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>in Uganda for sustainable African kitchens</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
