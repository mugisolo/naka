import React, { useState } from 'react';
import { Order, Review, Product } from '../types';
import { 
  User, 
  Package, 
  MapPin, 
  Star, 
  Download, 
  RotateCcw, 
  Plus, 
  CheckCircle2, 
  Phone, 
  Mail, 
  ShieldCheck,
  FileText
} from 'lucide-react';

interface CustomerAccountProps {
  orders?: Order[];
  products?: Product[];
  onReorder?: (order: Order) => void;
  onSubmitReview?: (reviewData: Partial<Review>) => void;
}

export const CustomerAccount: React.FC<CustomerAccountProps> = ({
  orders = [],
  products = [],
  onReorder = (_order: Order) => {},
  onSubmitReview = (_reviewData: Partial<Review>) => {},
}) => {
  const safeOrders = orders || [];
  const safeProducts = products || [];
  const [profile, setProfile] = useState({
    name: 'Dr. Rebecca Namukasa',
    phone: '+256 776 892 110',
    email: 'rebecca.namukasa@gmail.com',
    location: 'Kisaasi Estate, Block 8, House 14',
    division: 'Nakawa Division, Kampala',
  });

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    productId: (safeProducts[0] && safeProducts[0].id) || 'prod-20kg',
    rating: 5,
    comment: '',
  });

  const [selectedInvoice, setSelectedInvoice] = useState<Order | null>(null);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) return;

    onSubmitReview({
      productId: reviewForm.productId,
      userName: profile.name,
      rating: reviewForm.rating,
      comment: reviewForm.comment,
      verifiedPurchase: true,
    });

    setShowReviewModal(false);
    setReviewForm({ productId: products[0]?.id || 'prod-20kg', rating: 5, comment: '' });
    alert('Thank you! Your verified review has been published.');
  };

  return (
    <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto" id="customer-account">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-gray-200 mb-8 gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold mb-1">
            <User className="w-3.5 h-3.5 text-emerald-700" />
            <span>Naka Clean Energy Member</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            My Account & Order History
          </h2>
        </div>

        <button
          onClick={() => setShowReviewModal(true)}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-emerald-950 font-black text-xs sm:text-sm rounded-xl shadow flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Star className="w-4 h-4 fill-emerald-950" />
          <span>Write a Review</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Customer Profile Card */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-emerald-900 text-amber-300 flex items-center justify-center font-black text-lg">
                {profile.name[0]}
              </div>
              <div>
                <h3 className="font-extrabold text-base text-gray-900">{profile.name}</h3>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  Verified Clean Fuel Consumer
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-gray-600 pt-2 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-gray-400" />
                <span>{profile.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-gray-400" />
                <span>{profile.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                <span>{profile.location}, {profile.division}</span>
              </div>
            </div>

            <button
              onClick={() => setIsEditingProfile(!isEditingProfile)}
              className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs rounded-xl transition-colors"
            >
              {isEditingProfile ? 'Close Editor' : 'Edit Delivery Details'}
            </button>

            {isEditingProfile && (
              <div className="space-y-2 pt-2 border-t border-gray-200 text-xs">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full px-3 py-1.5 border rounded-lg"
                />
                <input
                  type="tel"
                  placeholder="Phone"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="w-full px-3 py-1.5 border rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Delivery Address"
                  value={profile.location}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                  className="w-full px-3 py-1.5 border rounded-lg"
                />
                <button
                  onClick={() => setIsEditingProfile(false)}
                  className="w-full py-1.5 bg-emerald-900 text-white font-bold rounded-lg"
                >
                  Save Profile
                </button>
              </div>
            )}
          </div>

          {/* Environmental Impact Badge */}
          <div className="bg-emerald-950 text-white p-5 rounded-2xl border border-emerald-800 space-y-2">
            <span className="text-[10px] font-bold text-amber-300 uppercase tracking-widest">
              Your Green Cooking Impact
            </span>
            <h4 className="text-base font-extrabold">6.8 Trees Saved in Uganda</h4>
            <p className="text-xs text-emerald-200 leading-relaxed">
              By cooking with Naka's Best agro-waste briquettes, you have stopped ~320 kg of carbon monoxide smoke from entering your home.
            </p>
          </div>
        </div>

        {/* Right: Past Orders & Reorder List */}
        <div className="lg:col-span-8 space-y-4">
          <h3 className="font-extrabold text-lg text-gray-900 flex items-center gap-2">
            <Package className="w-5 h-5 text-emerald-800" />
            <span>Past Orders & Re-Orders</span>
          </h3>

          <div className="space-y-3">
            {safeOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-3 hover:border-emerald-300 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-gray-100 gap-2">
                  <div>
                    <span className="text-xs font-bold text-gray-900">{order.orderNumber}</span>
                    <span className="text-xs text-gray-500 ml-2">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                        order.status === 'DELIVERED'
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {order.status.replace(/_/g, ' ')}
                    </span>
                    <span className="text-sm font-black text-emerald-950">
                      {order.total.toLocaleString()} UGX
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-1 text-xs text-gray-700">
                  {order.items.map((it, i) => (
                    <div key={i} className="flex justify-between">
                      <span>{it.quantity} × {it.productName} ({it.weightKg}kg)</span>
                      <strong className="text-gray-900">{it.totalPrice.toLocaleString()} UGX</strong>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <button
                    onClick={() => setSelectedInvoice(order)}
                    className="text-xs font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Receipt / Invoice</span>
                  </button>

                  <button
                    onClick={() => onReorder(order)}
                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-emerald-950 font-extrabold text-xs rounded-xl shadow flex items-center gap-1.5 transition-transform hover:scale-105 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Buy Again (Re-Order)</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Invoice Modal Simulation */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 relative">
            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
              <div>
                <h3 className="font-extrabold text-base text-gray-900">Official Commercial Receipt</h3>
                <p className="text-[11px] text-gray-500">Naka's Best Premium Briquettes • B.E.S.T Technologies Ltd</p>
              </div>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="text-xs font-bold px-2.5 py-1 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Close
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs text-gray-700">
              <div className="flex justify-between">
                <span>Receipt Number:</span>
                <strong className="text-gray-900">{selectedInvoice.orderNumber}</strong>
              </div>
              <div className="flex justify-between">
                <span>Customer:</span>
                <strong>{selectedInvoice.customerName}</strong>
              </div>
              <div className="flex justify-between">
                <span>Payment Reference:</span>
                <strong className="text-emerald-800">{selectedInvoice.paymentRef || 'FLW-MOMO-OK'}</strong>
              </div>
              <div className="flex justify-between">
                <span>Payment Method:</span>
                <strong>{selectedInvoice.paymentMethod}</strong>
              </div>

              <div className="border-t border-b py-2 space-y-1">
                {selectedInvoice.items.map((it, i) => (
                  <div key={i} className="flex justify-between">
                    <span>{it.quantity} × {it.productName}</span>
                    <span>{it.totalPrice.toLocaleString()} UGX</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between font-black text-sm text-gray-900 pt-1">
                <span>Total Amount (UGX):</span>
                <span>{selectedInvoice.total.toLocaleString()} UGX</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => {
                  alert('Receipt downloaded in PDF format.');
                  setSelectedInvoice(null);
                }}
                className="px-4 py-2 bg-emerald-900 text-amber-300 font-extrabold text-xs rounded-xl shadow flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 relative">
            <h3 className="font-extrabold text-lg text-gray-900 mb-1">Write a Review</h3>
            <p className="text-xs text-gray-500 mb-4">Share your cooking experience with other Ugandan households and restaurants.</p>

            <form onSubmit={handleReviewSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Select Product</label>
                <select
                  value={reviewForm.productId}
                  onChange={(e) => setReviewForm({ ...reviewForm, productId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg outline-none"
                >
                  {safeProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.weightKg}kg)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Rating</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                      className="p-1"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= reviewForm.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Your Review Feedback *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="How long did the briquettes burn? Was there any smoke?"
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="px-4 py-2 border rounded-lg font-bold text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-900 text-amber-300 font-extrabold rounded-lg shadow"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
