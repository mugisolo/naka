import React, { useState } from 'react';
import { CartItem, PaymentMethod, Promotion } from '../types';
import { 
  ShoppingCart, 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  CreditCard, 
  Phone, 
  ShieldCheck, 
  MapPin, 
  Truck, 
  Sparkles, 
  CheckCircle2,
  AlertCircle,
  Calendar,
  Clock,
  Navigation,
  Copy,
  Check,
  ArrowRight,
  Banknote
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items?: CartItem[];
  onUpdateQuantity?: (productId: string, quantity: number) => void;
  onRemoveItem?: (productId: string) => void;
  onClearCart?: () => void;
  onCheckoutSuccess?: (newOrder: any) => void;
  onCheckoutSubmit?: (newOrder: any) => Promise<any> | void;
  promotions?: Promotion[];
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items = [],
  onUpdateQuantity = (_id: string, _qty: number) => {},
  onRemoveItem = (_id: string) => {},
  onClearCart = () => {},
  onCheckoutSuccess,
  onCheckoutSubmit,
  promotions = [],
}) => {
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3>(1);
  const [viewMode, setViewMode] = useState<'CART' | 'CHECKOUT'>('CART');

  // Step 1: Delivery details
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<'KAMPALA' | 'WAKISO' | 'ENTEBBE' | 'OTHER'>('KAMPALA');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [preferredDate, setPreferredDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [preferredTime, setPreferredTime] = useState<'MORNING' | 'AFTERNOON' | 'EVENING'>('MORNING');
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Step 2: Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('MOBILE_MONEY_MTN');

  // Promo code
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<Promotion | null>(null);
  const [promoError, setPromoError] = useState('');

  // Processing & Confirmation
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<any>(null);
  const [copiedOrderNumber, setCopiedOrderNumber] = useState(false);

  if (!isOpen) return null;

  const safeItems = items || [];
  const subtotal = safeItems.reduce((acc, item) => acc + (item.product?.price || 0) * item.quantity, 0);

  // Zone Delivery Fee (Section A6)
  const zoneFees: Record<string, number> = {
    KAMPALA: 5000,
    WAKISO: 6000,
    ENTEBBE: 8000,
    OTHER: 12000,
  };
  const rawDeliveryFee = zoneFees[deliveryZone] || 5000;
  const deliveryFee = subtotal >= 300000 || subtotal === 0 ? 0 : rawDeliveryFee;

  // Promo calculation
  let discountAmount = 0;
  if (appliedPromo) {
    if (appliedPromo.discountType === 'PERCENTAGE') {
      discountAmount = (subtotal * appliedPromo.discountValue) / 100;
    } else {
      discountAmount = appliedPromo.discountValue;
    }
  }

  const total = Math.max(0, subtotal + deliveryFee - discountAmount);

  // Auto-detect Uganda network
  const isMTN = customerPhone.startsWith('077') || customerPhone.startsWith('078') || customerPhone.startsWith('076') || customerPhone.startsWith('+25677') || customerPhone.startsWith('+25678') || customerPhone.startsWith('+25676');
  const isAirtel = customerPhone.startsWith('070') || customerPhone.startsWith('075') || customerPhone.startsWith('074') || customerPhone.startsWith('+25670') || customerPhone.startsWith('+25675') || customerPhone.startsWith('+25674');

  const handleApplyPromo = () => {
    setPromoError('');
    if (!promoCode.trim()) return;
    const found = (promotions || []).find(
      (p) => p && p.code?.toUpperCase() === promoCode.trim().toUpperCase() && p.isActive
    );
    if (found) {
      setAppliedPromo(found);
      setPromoError('');
    } else {
      setPromoError('Invalid code. Try CLEAN2026 or RESTAURANT10');
    }
  };

  const handleUseMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setDeliveryLocation(`GPS: Lat ${pos.coords.latitude.toFixed(4)}, Long ${pos.coords.longitude.toFixed(4)} (Kampala Metro)`);
        },
        () => {
          setDeliveryLocation('Kawempe Commercial Depot, Kampala');
        }
      );
    } else {
      setDeliveryLocation('Kawempe Commercial Depot, Kampala');
    }
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerPhone || !deliveryLocation) {
      alert('Please fill in your name, phone number, and delivery location.');
      return;
    }
    setCheckoutStep(2);
  };

  const handleFinalOrderSubmit = async () => {
    setIsSubmitting(true);
    const newOrderData = {
      items: items.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
        price: i.product.price,
      })),
      customerName,
      customerPhone,
      customerEmail: customerEmail || 'customer@nakasbest.ug',
      deliveryAddress: {
        name: customerName,
        phone: customerPhone,
        location: deliveryLocation,
        zone: deliveryZone,
        preferredDate,
        preferredTime,
        instructions: specialInstructions,
      },
      paymentMethod,
      discountCode: appliedPromo?.code,
    };

    try {
      setTimeout(() => {
        setIsSubmitting(false);
        const placed = {
          ...newOrderData,
          id: `ord-${Date.now()}`,
          orderNumber: `NB-ORD-${Math.floor(1000 + Math.random() * 9000)}`,
          subtotal,
          deliveryFee,
          discount: discountAmount,
          total,
          status: 'CONFIRMED',
          paymentStatus: 'PAID',
          createdAt: new Date().toISOString(),
        };
        setCreatedOrder(placed);
        setCheckoutStep(3);
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
        });
        if (onCheckoutSubmit) onCheckoutSubmit(placed);
        if (onCheckoutSuccess) onCheckoutSuccess(placed);
        onClearCart();
      }, 1400);
    } catch (err) {
      setIsSubmitting(false);
      alert('Error creating order. Please try again.');
    }
  };

  const copyOrder = (orderNo: string) => {
    navigator.clipboard.writeText(orderNo);
    setCopiedOrderNumber(true);
    setTimeout(() => setCopiedOrderNumber(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        onClick={onClose} 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
      />

      {/* Drawer Container: Responsive bottom sheet on mobile (85% height), right drawer on desktop */}
      <div className="fixed inset-x-0 bottom-0 md:inset-y-0 md:left-auto md:right-0 max-h-[88vh] md:max-h-full w-full md:max-w-md bg-[#FFFFFF] shadow-2xl flex flex-col rounded-t-2xl md:rounded-none z-10">
        
        {/* Top Header */}
        <div className="p-4 bg-[#1B5E20] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-[#FFB300]" />
            <h3 className="font-bold text-base">
              {viewMode === 'CART' ? `My Cart (${items.reduce((a, b) => a + b.quantity, 0)} items)` : 'Express Checkout'}
            </h3>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-full text-emerald-200 hover:text-white hover:bg-[#0D3B10] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          
          {/* VIEW 1: CART ITEMS */}
          {viewMode === 'CART' && (
            <>
              {items.length === 0 ? (
                <div className="text-center py-16 space-y-3 text-[#616161]">
                  <ShoppingCart className="w-12 h-12 mx-auto text-[#E0E0E0]" />
                  <p className="text-sm font-bold text-[#212121]">Your cart is empty.</p>
                  <p className="text-xs text-[#616161]">Add 20kg, 50kg or 70kg bio-briquettes to start saving fuel costs.</p>
                  <button
                    onClick={onClose}
                    className="mt-3 px-4 py-2 bg-[#1B5E20] text-white font-medium text-xs rounded-md shadow"
                  >
                    Browse Catalog
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-3 p-3 bg-[#FAFAF8] rounded-lg border border-[#E0E0E0]"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-14 h-14 object-cover rounded bg-gray-200 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-xs text-[#212121] truncate">{product.name}</h4>
                        <p className="text-xs font-mono-data font-bold text-[#1B5E20] mt-0.5">
                          UGX {product.price.toLocaleString()}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex items-center border border-[#E0E0E0] rounded bg-white">
                            <button
                              onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                              className="px-2 py-0.5 text-xs text-[#616161] hover:bg-gray-100 font-bold"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-mono-data font-bold">{quantity}</span>
                            <button
                              onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                              className="px-2 py-0.5 text-xs text-[#616161] hover:bg-gray-100 font-bold"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            onClick={() => onRemoveItem(product.id)}
                            className="text-[#9E9E9E] hover:text-[#D32F2F] p-1 cursor-pointer"
                            title="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="text-right font-mono-data font-bold text-xs text-[#3E2723]">
                        UGX {(product.price * quantity).toLocaleString()}
                      </div>
                    </div>
                  ))}

                  {/* Promo Code Input (Section A5) */}
                  <div className="pt-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Promo code (e.g. CLEAN2026)"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        className="flex-1 px-3 py-2 bg-[#FFFFFF] border border-[#E0E0E0] rounded-md text-xs outline-none focus:border-[#1B5E20]"
                      />
                      <button
                        onClick={handleApplyPromo}
                        className="px-4 py-2 bg-[#1B5E20] text-white font-medium text-xs rounded-md hover:bg-[#0D3B10] cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    {appliedPromo && (
                      <p className="text-xs text-[#2E7D32] font-semibold mt-1.5 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-[#FFB300]" />
                        Promo applied: {appliedPromo.name} (-UGX {discountAmount.toLocaleString()})
                      </p>
                    )}
                    {promoError && (
                      <p className="text-xs text-[#D32F2F] mt-1.5 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {promoError}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* VIEW 2: 3-STEP CHECKOUT FLOW (Section A6) */}
          {viewMode === 'CHECKOUT' && (
            <div className="space-y-4">
              
              {/* Progress Indicator */}
              <div className="flex items-center justify-between border-b border-[#E0E0E0] pb-3 text-xs">
                <div className={`flex items-center gap-1.5 font-bold ${checkoutStep >= 1 ? 'text-[#1B5E20]' : 'text-[#9E9E9E]'}`}>
                  <span className="w-5 h-5 rounded-full bg-[#1B5E20] text-white flex items-center justify-center text-[10px]">1</span>
                  <span>Delivery</span>
                </div>
                <div className="h-[1px] w-8 bg-[#E0E0E0]" />
                <div className={`flex items-center gap-1.5 font-bold ${checkoutStep >= 2 ? 'text-[#1B5E20]' : 'text-[#9E9E9E]'}`}>
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${checkoutStep >= 2 ? 'bg-[#1B5E20] text-white' : 'bg-gray-200 text-gray-600'}`}>2</span>
                  <span>Payment</span>
                </div>
                <div className="h-[1px] w-8 bg-[#E0E0E0]" />
                <div className={`flex items-center gap-1.5 font-bold ${checkoutStep === 3 ? 'text-[#1B5E20]' : 'text-[#9E9E9E]'}`}>
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${checkoutStep === 3 ? 'bg-[#1B5E20] text-white' : 'bg-gray-200 text-gray-600'}`}>3</span>
                  <span>Confirm</span>
                </div>
              </div>

              {/* STEP 1: Delivery Details */}
              {checkoutStep === 1 && (
                <form onSubmit={handleProceedToPayment} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold text-[#212121] mb-1">Full Name / Business *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Timothy Mukasa (Victoria Grill)"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2.5 border border-[#E0E0E0] rounded-md outline-none focus:border-[#1B5E20]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="font-semibold text-[#212121]">Uganda Phone *</label>
                        {isMTN && <span className="text-[10px] bg-yellow-100 text-yellow-800 font-bold px-1 rounded">MTN</span>}
                        {isAirtel && <span className="text-[10px] bg-red-100 text-red-800 font-bold px-1 rounded">Airtel</span>}
                      </div>
                      <input
                        type="tel"
                        required
                        placeholder="0770 000 000"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full px-3 py-2.5 border border-[#E0E0E0] rounded-md outline-none focus:border-[#1B5E20]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#212121] mb-1">Email (Optional)</label>
                      <input
                        type="email"
                        placeholder="customer@email.com"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className="w-full px-3 py-2.5 border border-[#E0E0E0] rounded-md outline-none focus:border-[#1B5E20]"
                      />
                    </div>
                  </div>

                  {/* Delivery Zone Selector (Zone-based fees) */}
                  <div>
                    <label className="block font-semibold text-[#212121] mb-1">Delivery District / Zone *</label>
                    <select
                      value={deliveryZone}
                      onChange={(e) => setDeliveryZone(e.target.value as any)}
                      className="w-full px-3 py-2.5 border border-[#E0E0E0] rounded-md outline-none focus:border-[#1B5E20] bg-white"
                    >
                      <option value="KAMPALA">Kampala Metro (Kawempe, Nakawa, Central, Makindye) — UGX 5,000</option>
                      <option value="WAKISO">Wakiso District (Kira, Nansana, Kyengera) — UGX 6,000</option>
                      <option value="ENTEBBE">Entebbe Road & Town — UGX 8,000</option>
                      <option value="OTHER">Mukono / Outside Metro — UGX 12,000</option>
                    </select>
                  </div>

                  {/* Specific Location + GPS auto-capture */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="font-semibold text-[#212121]">Street / Landmark / House *</label>
                      <button
                        type="button"
                        onClick={handleUseMyLocation}
                        className="text-[11px] font-bold text-[#1B5E20] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Navigation className="w-3 h-3" />
                        <span>Use GPS</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Plot 14 Kira Road, near TotalEnergies"
                      value={deliveryLocation}
                      onChange={(e) => setDeliveryLocation(e.target.value)}
                      className="w-full px-3 py-2.5 border border-[#E0E0E0] rounded-md outline-none focus:border-[#1B5E20]"
                    />
                  </div>

                  {/* Date & Preferred Time Slots */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold text-[#212121] mb-1">Preferred Date</label>
                      <input
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full px-3 py-2 border border-[#E0E0E0] rounded-md outline-none focus:border-[#1B5E20]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#212121] mb-1">Delivery Time Slot</label>
                      <select
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value as any)}
                        className="w-full px-3 py-2 border border-[#E0E0E0] rounded-md outline-none focus:border-[#1B5E20] bg-white"
                      >
                        <option value="MORNING">Morning (8 AM - 12 PM)</option>
                        <option value="AFTERNOON">Afternoon (12 PM - 5 PM)</option>
                        <option value="EVENING">Evening (5 PM - 8 PM)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#212121] mb-1">Special Instructions</label>
                    <input
                      type="text"
                      placeholder="e.g. Call upon arrival, bring sacks to kitchen backdoor"
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                      className="w-full px-3 py-2 border border-[#E0E0E0] rounded-md outline-none focus:border-[#1B5E20]"
                    />
                  </div>

                  <div className="pt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setViewMode('CART')}
                      className="px-4 py-2.5 border border-[#E0E0E0] text-[#616161] font-semibold rounded-md"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-[#1B5E20] hover:bg-[#0D3B10] text-white font-bold rounded-md flex items-center justify-center gap-1.5 shadow"
                    >
                      <span>Proceed to Payment</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 2: Payment Method */}
              {checkoutStep === 2 && (
                <div className="space-y-3 text-xs">
                  <p className="font-bold text-[#212121]">Select Payment Channel:</p>

                  <div className="space-y-2">
                    {/* MTN MoMo */}
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('MOBILE_MONEY_MTN')}
                      className={`w-full p-3 rounded-lg border text-left flex items-center justify-between transition-all cursor-pointer ${
                        paymentMethod === 'MOBILE_MONEY_MTN'
                          ? 'border-[#FFB300] bg-yellow-50/70 ring-2 ring-[#FFB300]'
                          : 'border-[#E0E0E0] bg-white hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#FFB300] text-[#3E2723] font-bold flex items-center justify-center text-xs">
                          MTN
                        </div>
                        <div>
                          <p className="font-bold text-[#212121]">MTN Mobile Money</p>
                          <p className="text-[11px] text-[#616161]">Instant prompt to {customerPhone || 'your phone'}</p>
                        </div>
                      </div>
                      <span className="font-mono-data font-bold text-[#1B5E20]">UGX {total.toLocaleString()}</span>
                    </button>

                    {/* Airtel Money */}
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('MOBILE_MONEY_AIRTEL')}
                      className={`w-full p-3 rounded-lg border text-left flex items-center justify-between transition-all cursor-pointer ${
                        paymentMethod === 'MOBILE_MONEY_AIRTEL'
                          ? 'border-red-500 bg-red-50/70 ring-2 ring-red-500'
                          : 'border-[#E0E0E0] bg-white hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-red-600 text-white font-bold flex items-center justify-center text-xs">
                          Airtel
                        </div>
                        <div>
                          <p className="font-bold text-[#212121]">Airtel Money</p>
                          <p className="text-[11px] text-[#616161]">Instant prompt to {customerPhone || 'your phone'}</p>
                        </div>
                      </div>
                      <span className="font-mono-data font-bold text-[#1B5E20]">UGX {total.toLocaleString()}</span>
                    </button>

                    {/* Bank Transfer */}
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('BANK_TRANSFER')}
                      className={`w-full p-3 rounded-lg border text-left flex items-center justify-between transition-all cursor-pointer ${
                        paymentMethod === 'BANK_TRANSFER'
                          ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600'
                          : 'border-[#E0E0E0] bg-white hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center">
                          <CreditCard className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-[#212121]">Bank / EFT Transfer</p>
                          <p className="text-[11px] text-[#616161]">Stanbic Bank • B.E.S.T Ltd (Acct: 90300188294)</p>
                        </div>
                      </div>
                      <span className="font-mono-data font-bold text-[#1B5E20]">UGX {total.toLocaleString()}</span>
                    </button>

                    {/* Cash on Delivery */}
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
                      className={`w-full p-3 rounded-lg border text-left flex items-center justify-between transition-all cursor-pointer ${
                        paymentMethod === 'CASH_ON_DELIVERY'
                          ? 'border-[#1B5E20] bg-[#E8F5E9] ring-2 ring-[#1B5E20]'
                          : 'border-[#E0E0E0] bg-white hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#1B5E20] text-white flex items-center justify-center">
                          <Banknote className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-[#212121]">Cash on Delivery</p>
                          <p className="text-[11px] text-[#616161]">Pay cash directly to dispatch driver upon delivery</p>
                        </div>
                      </div>
                      <span className="font-mono-data font-bold text-[#1B5E20]">UGX {total.toLocaleString()}</span>
                    </button>
                  </div>

                  <div className="pt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep(1)}
                      className="px-4 py-2.5 border border-[#E0E0E0] text-[#616161] font-semibold rounded-md"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleFinalOrderSubmit}
                      disabled={isSubmitting}
                      className="flex-1 py-3 bg-[#FFB300] hover:bg-[#FFD54F] text-[#3E2723] font-bold text-sm rounded-md shadow active:scale-[0.98] cursor-pointer"
                    >
                      {isSubmitting ? 'Processing Payment...' : `Confirm & Pay UGX ${total.toLocaleString()}`}
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: Order Confirmation (Section A6) */}
              {checkoutStep === 3 && createdOrder && (
                <div className="text-center py-4 space-y-4 animate-scale-in">
                  <div className="w-16 h-16 bg-[#E8F5E9] text-[#2E7D32] rounded-full flex items-center justify-center mx-auto shadow-inner">
                    <CheckCircle2 className="w-10 h-10 stroke-[2.5]" />
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-[#212121]">Thank You, Order Placed!</h3>
                    <p className="text-xs text-[#616161] mt-1">
                      Your Naka's Best briquettes have been registered for dispatch.
                    </p>
                  </div>

                  {/* Order ID Box */}
                  <div className="bg-[#FAFAF8] p-3 rounded-lg border border-[#E0E0E0] flex items-center justify-between">
                    <div>
                      <p className="text-[11px] text-[#616161]">Order Reference Number</p>
                      <p className="text-sm font-mono-data font-bold text-[#1B5E20]">{createdOrder.orderNumber}</p>
                    </div>
                    <button
                      onClick={() => copyOrder(createdOrder.orderNumber)}
                      className="px-2.5 py-1.5 bg-white border border-[#E0E0E0] rounded text-xs text-[#616161] hover:text-[#212121] flex items-center gap-1 cursor-pointer"
                    >
                      {copiedOrderNumber ? <Check className="w-3.5 h-3.5 text-[#2E7D32]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedOrderNumber ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  {/* Details Card */}
                  <div className="bg-[#FAFAF8] p-3 rounded-lg border border-[#E0E0E0] text-left text-xs space-y-2">
                    <div className="flex justify-between border-b border-[#E0E0E0] pb-1">
                      <span className="text-[#616161]">Estimated Delivery:</span>
                      <strong className="text-[#212121]">Tomorrow Morning (8 - 12 PM)</strong>
                    </div>
                    <div className="flex justify-between border-b border-[#E0E0E0] pb-1">
                      <span className="text-[#616161]">Delivery Address:</span>
                      <strong className="text-[#212121] truncate max-w-[200px]">{deliveryLocation}</strong>
                    </div>
                    <div className="flex justify-between border-b border-[#E0E0E0] pb-1">
                      <span className="text-[#616161]">Payment Status:</span>
                      <span className="font-bold text-[#2E7D32]">Paid via {paymentMethod}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#616161]">Total Amount:</span>
                      <strong className="text-sm font-mono-data text-[#1B5E20]">UGX {total.toLocaleString()}</strong>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2">
                    <button
                      onClick={() => {
                        setViewMode('CART');
                        setCheckoutStep(1);
                        onClose();
                      }}
                      className="w-full py-3 bg-[#1B5E20] hover:bg-[#0D3B10] text-white font-bold text-xs uppercase tracking-wider rounded-md shadow"
                    >
                      Done & Track My Order
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Footer Checkout Summary (Only visible on Cart view) */}
        {viewMode === 'CART' && items.length > 0 && (
          <div className="p-4 bg-[#FAFAF8] border-t border-[#E0E0E0] space-y-3 shrink-0">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#616161]">
                <span>Subtotal ({items.length} items):</span>
                <span className="font-mono-data font-bold">UGX {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#616161]">
                <span>Delivery (Kampala / Wakiso):</span>
                <span className="font-mono-data font-bold">
                  {deliveryFee === 0 ? <span className="text-[#2E7D32] font-bold">FREE (Bulk)</span> : `UGX ${deliveryFee.toLocaleString()}`}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#2E7D32] font-bold">
                  <span>Promo Discount:</span>
                  <span className="font-mono-data">-UGX {discountAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold text-[#212121] pt-1.5 border-t border-[#E0E0E0]">
                <span>Total Amount:</span>
                <span className="text-[#3E2723] font-mono-data font-extrabold text-base">
                  UGX {total.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setViewMode('CHECKOUT');
                setCheckoutStep(1);
              }}
              className="w-full py-3.5 bg-[#FFB300] hover:bg-[#FFD54F] text-[#3E2723] font-bold text-sm uppercase tracking-wide rounded-md shadow flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
            >
              <span>Proceed to Checkout →</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
