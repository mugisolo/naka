import React, { useState } from 'react';
import { 
  BusinessState, 
  Order, 
  Delivery, 
  Product, 
  RawMaterial, 
  ProductionBatch, 
  Expense 
} from '../types';
import { 
  Truck, 
  Coins, 
  Factory, 
  Store, 
  CheckCircle2, 
  Phone, 
  MapPin, 
  Camera, 
  FileText, 
  Plus, 
  DollarSign, 
  Clock, 
  ShieldCheck, 
  Check, 
  ArrowRight,
  Sparkles
} from 'lucide-react';

interface RoleDashboardsProps {
  role: 'FINANCE' | 'PRODUCTION' | 'DELIVERY' | 'DISTRIBUTOR';
  state: BusinessState;
  onUpdateOrderStatus: (orderId: string, data: any) => void;
  onCreateExpense: (data: any) => void;
  onCreateProductionBatch: (data: any) => void;
  onPlaceWholesaleOrder: (orderData: any) => void;
}

export const RoleDashboards: React.FC<RoleDashboardsProps> = ({
  role,
  state,
  onUpdateOrderStatus,
  onCreateExpense,
  onCreateProductionBatch,
  onPlaceWholesaleOrder,
}) => {
  // Delivery Driver State
  const [selectedDelivery, setSelectedDelivery] = useState<Order | null>(
    (state?.orders || []).find((o) => o && (o.status === 'OUT_FOR_DELIVERY' || o.status === 'CONFIRMED')) ||
      (state?.orders && state.orders[0]) ||
      null
  );
  const [deliveryNoteInput, setDeliveryNoteInput] = useState('');
  const [collectedCOD, setCollectedCOD] = useState(false);

  // Distributor Wholesale Order State
  const [wholesaleQty, setWholesaleQty] = useState<{ [productId: string]: number }>({
    'prod-50kg': 20,
    'prod-20kg': 30,
  });

  const handleWholesaleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const items = Object.entries(wholesaleQty)
      .filter(([_, qty]) => Number(qty) > 0)
      .map(([productId, quantity]) => ({ productId, quantity: Number(quantity) }));

    if (items.length === 0) return;

    onPlaceWholesaleOrder({
      items,
      customerName: 'GreenFlame Energy Solutions - Nakawa (Distributor)',
      customerPhone: '+256 772 901 334',
      customerEmail: 'sales@greenflame.co.ug',
      deliveryAddress: {
        name: 'GreenFlame Nakawa Depot',
        phone: '+256 772 901 334',
        location: 'Nakawa Market Wholesale Lane',
        division: 'Nakawa',
      },
      paymentMethod: 'MOBILE_MONEY_MTN',
    });

    alert('Wholesale replenishment order placed! Stock will be dispatched from Kawempe HQ.');
  };

  // ==================== 1. DELIVERY DRIVER VIEW ====================
  if (role === 'DELIVERY') {
    return (
      <div className="py-8 px-4 sm:px-6 max-w-5xl mx-auto space-y-6" id="driver-dashboard">
        <div className="flex items-center justify-between pb-4 border-b border-gray-200">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-purple-600 text-white text-xs font-black uppercase">
                Driver Route Console
              </span>
              <span className="text-xs text-gray-500">Musa Kirumira (Isuzu Elf UBN 412X)</span>
            </div>
            <h2 className="text-2xl font-black text-gray-900 mt-1">Today’s Delivery Manifest</h2>
          </div>
          <div className="text-right">
            <span className="text-xs text-purple-700 font-bold bg-purple-50 px-3 py-1 rounded-full">
              {state.orders.filter((o) => o.status === 'OUT_FOR_DELIVERY').length} En Route
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Orders List */}
          <div className="lg:col-span-5 space-y-3">
            {state.orders.map((ord) => (
              <div
                key={ord.id}
                onClick={() => setSelectedDelivery(ord)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  selectedDelivery?.id === ord.id
                    ? 'bg-purple-900 text-white border-purple-800 shadow-md'
                    : 'bg-white text-gray-800 border-gray-200 hover:border-purple-300'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold">{ord.orderNumber}</span>
                    <h4 className="font-extrabold text-sm mt-0.5">{ord.customerName}</h4>
                    <p className={`text-xs ${selectedDelivery?.id === ord.id ? 'text-purple-200' : 'text-gray-500'}`}>
                      {typeof ord.deliveryAddress === 'string' ? ord.deliveryAddress : ord.deliveryAddress.location}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      ord.status === 'DELIVERED'
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-amber-400 text-emerald-950'
                    }`}
                  >
                    {ord.status}
                  </span>
                </div>

                <div className="mt-3 pt-2 border-t border-gray-200/30 flex justify-between items-center text-xs">
                  <span>{ord.items.length} items ({ord.total.toLocaleString()} UGX)</span>
                  <span className="font-bold">{ord.paymentMethod === 'CASH_ON_DELIVERY' ? 'Collect COD' : 'Prepaid (MoMo)'}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Right: Active Delivery Action Pad */}
          {selectedDelivery && (
            <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-6">
              <div className="flex justify-between items-start pb-4 border-b border-gray-100">
                <div>
                  <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full">
                    {selectedDelivery.orderNumber}
                  </span>
                  <h3 className="text-xl font-black text-gray-900 mt-1">{selectedDelivery.customerName}</h3>
                  <p className="text-xs text-gray-600 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-purple-600" />
                    <span>
                      {typeof selectedDelivery.deliveryAddress === 'string'
                        ? selectedDelivery.deliveryAddress
                        : `${selectedDelivery.deliveryAddress.location} (${selectedDelivery.deliveryAddress.division || 'Kampala'})`}
                    </span>
                  </p>
                </div>
                <a
                  href={`tel:${selectedDelivery.customerPhone}`}
                  className="px-3.5 py-2 bg-emerald-900 text-amber-300 font-extrabold text-xs rounded-xl shadow flex items-center gap-1.5"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Customer</span>
                </a>
              </div>

              {/* Items checklist */}
              <div className="space-y-2 text-xs">
                <p className="font-bold text-gray-700 uppercase tracking-wider">Loading Payload:</p>
                <div className="bg-gray-50 p-3 rounded-xl space-y-1.5 border border-gray-200">
                  {selectedDelivery.items.map((it, i) => (
                    <div key={i} className="flex justify-between font-medium">
                      <span>{it.quantity} × {it.productName} ({it.weightKg}kg)</span>
                      <strong>{it.totalPrice.toLocaleString()} UGX</strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Update Buttons */}
              <div className="space-y-3 pt-2">
                <p className="font-bold text-xs text-gray-700">Update Live Delivery Status:</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      onUpdateOrderStatus(selectedDelivery.id, {
                        status: 'OUT_FOR_DELIVERY',
                        assignedDriver: 'Musa Kirumira',
                        driverPhone: '+256 774 551 229',
                      });
                      alert('Status updated: Order is now marked OUT FOR DELIVERY.');
                    }}
                    className="py-2.5 bg-amber-500 hover:bg-amber-400 text-emerald-950 font-black text-xs rounded-xl shadow"
                  >
                    1. Mark Out for Delivery (In Transit)
                  </button>

                  <button
                    onClick={() => {
                      onUpdateOrderStatus(selectedDelivery.id, {
                        status: 'DELIVERED',
                        paymentStatus: 'PAID',
                        deliveryNotes: deliveryNoteInput || 'Handed to customer safely. Signed and verified.',
                        proofPhoto: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80',
                      });
                      alert('Order marked DELIVERED with digital photo proof!');
                    }}
                    className="py-2.5 bg-emerald-900 hover:bg-emerald-800 text-amber-300 font-black text-xs rounded-xl shadow flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>2. Complete & Verify Delivery</span>
                  </button>
                </div>
              </div>

              {/* Delivery Notes & Digital Proof */}
              <div className="space-y-2 text-xs pt-2">
                <label className="block font-bold text-gray-700">Driver Drop-Off Notes:</label>
                <input
                  type="text"
                  placeholder="e.g. Offloaded at restaurant back gate. Signed by Head Chef."
                  value={deliveryNoteInput}
                  onChange={(e) => setDeliveryNoteInput(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== 2. DISTRIBUTOR WHOLESALE PORTAL ====================
  if (role === 'DISTRIBUTOR') {
    return (
      <div className="py-8 px-4 sm:px-6 max-w-5xl mx-auto space-y-6" id="distributor-portal">
        <div className="flex items-center justify-between pb-4 border-b border-gray-200">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-teal-600 text-white text-xs font-black uppercase">
                Wholesale Partner Portal
              </span>
              <span className="text-xs text-gray-500">GreenFlame Nakawa Depot</span>
            </div>
            <h2 className="text-2xl font-black text-gray-900 mt-1">Wholesale Inventory & Stock Orders</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Wholesale Order Placement Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-gray-900">Order Bulk Factory Sacks (Wholesale Margin)</h3>
            <p className="text-xs text-gray-500">Enjoy 25% wholesale discount with direct factory truck dispatch.</p>

            <form onSubmit={handleWholesaleSubmit} className="space-y-4 text-xs">
              {state.products.filter(p => p.category === 'PREMIUM_BRIQUETTES').map((prod) => (
                <div key={prod.id} className="p-3 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-gray-900">{prod.name}</h4>
                    <p className="text-emerald-800 font-extrabold">
                      {(prod.price * 0.75).toLocaleString()} UGX / sack <span className="text-gray-400 font-normal line-through">({prod.price.toLocaleString()} UGX retail)</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      value={wholesaleQty[prod.id] || 0}
                      onChange={(e) => setWholesaleQty({ ...wholesaleQty, [prod.id]: Number(e.target.value) })}
                      className="w-16 px-2 py-1 border rounded bg-white text-center font-bold"
                    />
                    <span className="font-bold text-gray-600">Sacks</span>
                  </div>
                </div>
              ))}

              <button
                type="submit"
                className="w-full py-3 bg-emerald-900 hover:bg-emerald-800 text-amber-300 font-extrabold text-xs rounded-xl shadow"
              >
                Place Wholesale Replenishment Order
              </button>
            </form>
          </div>

          {/* Distributor Margin & Balance Card */}
          <div className="lg:col-span-5 bg-emerald-950 text-white rounded-3xl border border-emerald-800 p-6 space-y-4 shadow-xl">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-widest">
              Depot Financials
            </span>
            <h4 className="text-xl font-bold">25% Guaranteed Retail Margin</h4>
            <div className="space-y-2 text-xs text-emerald-100">
              <div className="flex justify-between border-b border-emerald-800 pb-1.5">
                <span>50kg Bag Retail Price:</span>
                <strong>80,000 UGX</strong>
              </div>
              <div className="flex justify-between border-b border-emerald-800 pb-1.5">
                <span>Your Wholesale Cost:</span>
                <strong className="text-amber-300">60,000 UGX</strong>
              </div>
              <div className="flex justify-between pt-1">
                <span>Profit Per 50kg Bag:</span>
                <strong className="text-emerald-400 font-black">+20,000 UGX</strong>
              </div>
            </div>

            <div className="pt-2">
              <div className="bg-emerald-900/80 p-3 rounded-xl border border-emerald-700 text-[11px] text-emerald-200">
                ⭐ Selling 100 sacks/month generates <strong>2,000,000 UGX</strong> net profit for your retail shop.
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== 3. FINANCE OR PRODUCTION VIEWS ====================
  return (
    <div className="py-8 px-4 sm:px-6 max-w-5xl mx-auto space-y-6">
      <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm">
        <h2 className="text-xl font-black text-gray-900">
          {role === 'FINANCE' ? 'Finance & Tax Management Portal' : 'Production Manager Operations Station'}
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          {role === 'FINANCE'
            ? 'Verify payments, reconcile MTN/Airtel transactions, and file URA PRN records.'
            : 'Formulate batches, track raw material bins, and calculate production yields.'}
        </p>
      </div>
    </div>
  );
};
