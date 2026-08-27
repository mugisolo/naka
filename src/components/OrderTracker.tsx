import React, { useState } from 'react';
import { Order } from '../types';
import { 
  Package, 
  Search, 
  CheckCircle2, 
  Clock, 
  Truck, 
  MapPin, 
  Phone, 
  ShieldCheck, 
  AlertCircle, 
  UserCheck,
  FileText
} from 'lucide-react';

interface OrderTrackerProps {
  orders?: Order[];
}

export const OrderTracker: React.FC<OrderTrackerProps> = ({ orders = [] }) => {
  const safeOrders = orders || [];
  const [searchCode, setSearchCode] = useState('');
  const [activeOrder, setActiveOrder] = useState<Order | null>(safeOrders[0] || null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchCode.trim()) return;
    const clean = searchCode.trim().toLowerCase();
    const found = safeOrders.find(
      (o) =>
        o &&
        ((o.orderNumber && o.orderNumber.toLowerCase() === clean) ||
          (o.id && o.id.toLowerCase() === clean) ||
          (o.customerPhone && o.customerPhone.includes(clean)))
    );
    if (found) {
      setActiveOrder(found);
    } else {
      alert(`No order found matching "${searchCode}". Try entering your full Order ID (e.g. NB-ORD-8821) or phone number.`);
    }
  };

  const stages = [
    { key: 'PENDING', label: 'Order Placed', desc: 'Received in queue' },
    { key: 'CONFIRMED', label: 'Payment Confirmed', desc: 'MoMo / Bank cleared' },
    { key: 'PREPARING', label: 'Bagging & Quality Check', desc: 'Factory dispatch' },
    { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', desc: 'Truck in transit' },
    { key: 'DELIVERED', label: 'Delivered', desc: 'Signed & verified' },
  ];

  const getStageIndex = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 0;
      case 'CONFIRMED':
        return 1;
      case 'PREPARING':
        return 2;
      case 'OUT_FOR_DELIVERY':
        return 3;
      case 'DELIVERED':
        return 4;
      default:
        return 1;
    }
  };

  const currentIndex = activeOrder ? getStageIndex(activeOrder.status) : 0;

  return (
    <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto" id="order-tracker">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold mb-2">
          <Truck className="w-3.5 h-3.5 text-emerald-700" />
          <span>Real-Time Dispatch Tracker</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          Track Your Briquettes Delivery
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 mt-1">
          Enter your Order Number (e.g. <strong>NB-ORD-8821</strong>) or phone number to see live driver updates and delivery timeline.
        </p>
      </div>

      {/* Search Box */}
      <form onSubmit={handleSearch} className="max-w-md mx-auto mb-10 flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Enter Order ID (e.g. NB-ORD-8821)..."
            value={searchCode}
            onChange={(e) => setSearchCode(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-xs sm:text-sm outline-none focus:ring-2 focus:ring-emerald-700 shadow-sm"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 bg-emerald-900 hover:bg-emerald-800 text-amber-300 font-bold text-xs sm:text-sm rounded-xl shadow transition-colors"
        >
          Track
        </button>
      </form>

      {/* Active Order Detail & Stage Timeline */}
      {activeOrder ? (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-xl p-6 sm:p-8 space-y-8">
          {/* Top Order Ribbon */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-gray-200 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                  {activeOrder.orderNumber}
                </span>
                <span className="text-xs text-gray-500">
                  Placed on {new Date(activeOrder.createdAt).toLocaleDateString()}
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-gray-900 mt-1">
                {activeOrder.customerName}
              </h3>
              <p className="text-xs text-gray-600 flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>
                  {typeof activeOrder.deliveryAddress === 'string'
                    ? activeOrder.deliveryAddress
                    : `${activeOrder.deliveryAddress.location} (${activeOrder.deliveryAddress.division || 'Kampala'})`}
                </span>
              </p>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-xs text-gray-500 block">Total Paid (MoMo / Bank):</span>
              <span className="text-2xl font-black text-emerald-950">
                {activeOrder.total.toLocaleString()} UGX
              </span>
              <span className="inline-block mt-1 text-[11px] font-bold bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded">
                Payment: {activeOrder.paymentStatus}
              </span>
            </div>
          </div>

          {/* 5-Stage Timeline Stepper */}
          <div className="relative">
            <div className="hidden sm:block absolute top-5 left-8 right-8 h-1 bg-gray-200 -z-0">
              <div
                className="h-full bg-emerald-600 transition-all duration-500"
                style={{ width: `${(currentIndex / (stages.length - 1)) * 100}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative z-10">
              {stages.map((stage, idx) => {
                const isPassed = idx <= currentIndex;
                const isCurrent = idx === currentIndex;

                return (
                  <div key={stage.key} className="flex sm:flex-col items-center gap-3 sm:text-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shadow transition-all ${
                        isCurrent
                          ? 'bg-amber-400 text-emerald-950 ring-4 ring-amber-300/50 scale-110 font-black'
                          : isPassed
                          ? 'bg-emerald-700 text-white'
                          : 'bg-gray-100 text-gray-400 border border-gray-300'
                      }`}
                    >
                      {isPassed ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                    </div>
                    <div>
                      <p className={`text-xs font-bold ${isCurrent ? 'text-emerald-900 font-black' : isPassed ? 'text-gray-900' : 'text-gray-400'}`}>
                        {stage.label}
                      </p>
                      <p className="text-[11px] text-gray-500">{stage.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Logistics & Driver Details Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
            {/* Driver & Transit info */}
            <div className="bg-emerald-50/80 border border-emerald-200 p-4 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-900 text-amber-300 flex items-center justify-center font-bold text-xs">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">Assigned Logistics Driver</p>
                    <h4 className="text-sm font-bold text-gray-900">
                      {activeOrder.assignedDriver || 'Musa Kirumira (Kawempe Fleet)'}
                    </h4>
                  </div>
                </div>

                {activeOrder.driverPhone && (
                  <a
                    href={`tel:${activeOrder.driverPhone}`}
                    className="px-3 py-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-amber-300 font-bold text-xs flex items-center gap-1 shadow"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call Driver</span>
                  </a>
                )}
              </div>

              <div className="text-xs text-gray-600 space-y-1 pt-1 border-t border-emerald-200">
                <div className="flex justify-between">
                  <span>Vehicle:</span>
                  <strong className="text-gray-900">Isuzu Elf 3-Ton (UBN 412X)</strong>
                </div>
                <div className="flex justify-between">
                  <span>Route Dispatch:</span>
                  <strong className="text-gray-900">Northern Bypass & Kampala Hubs</strong>
                </div>
              </div>
            </div>

            {/* Items in this Order */}
            <div className="bg-gray-50 border border-gray-200 p-4 rounded-2xl space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Order Items</p>
              <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
                {activeOrder.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-xs">
                    <span className="text-gray-800">
                      {item.quantity} × {item.productName} ({item.weightKg}kg)
                    </span>
                    <strong className="text-gray-900">{item.totalPrice.toLocaleString()} UGX</strong>
                  </div>
                ))}
              </div>

              {activeOrder.deliveryNotes && (
                <div className="mt-2 pt-2 border-t text-[11px] text-gray-500">
                  <strong>Notes:</strong> {activeOrder.deliveryNotes}
                </div>
              )}
            </div>
          </div>

          {/* Proof of Delivery Photo if delivered */}
          {activeOrder.status === 'DELIVERED' && activeOrder.proofPhoto && (
            <div className="bg-emerald-950 text-white p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={activeOrder.proofPhoto}
                  alt="Delivery Proof"
                  className="w-16 h-16 rounded-xl object-cover border-2 border-amber-400"
                />
                <div>
                  <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                    Digital Proof of Delivery
                  </span>
                  <h4 className="font-bold text-sm">Successfully Verified & Signed</h4>
                  <p className="text-xs text-emerald-200">Delivered directly to customer storekeeper.</p>
                </div>
              </div>
              <span className="text-xs font-bold bg-amber-400 text-emerald-950 px-3 py-1.5 rounded-xl">
                Verified Clean Delivery ✓
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-3xl border border-gray-200 text-gray-500">
          <Package className="w-12 h-12 text-gray-300 mx-auto mb-2" />
          <p className="font-bold text-base text-gray-700">No active tracking selected.</p>
          <p className="text-xs text-gray-400 mt-1">Enter your Order Number in the search bar above.</p>
        </div>
      )}
    </section>
  );
};
