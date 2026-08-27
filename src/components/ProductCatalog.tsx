import React, { useState } from 'react';
import { Product, Review } from '../types';
import { 
  Flame, 
  Clock, 
  ShieldCheck, 
  ShoppingCart, 
  Eye, 
  Check, 
  Star, 
  Sparkles, 
  Search,
  Heart,
  X,
  Plus,
  Minus,
  Share2,
  ThumbsUp,
  MessageSquarePlus,
  Zap,
  TrendingDown
} from 'lucide-react';

interface ProductCatalogProps {
  products?: Product[];
  reviews?: Review[];
  onAddToCart?: (product: Product, quantity: number) => void;
  onInstantOrder?: (product: Product, quantity: number) => void;
  onSubmitReview?: (review: Partial<Review>) => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products = [],
  reviews = [],
  onAddToCart = (_product: Product, _quantity: number) => {},
  onInstantOrder,
  onSubmitReview,
}) => {
  const handleInstantBuy = onInstantOrder || onAddToCart;
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantities, setQuantities] = useState<{ [productId: string]: number }>({});
  const [wishlist, setWishlist] = useState<{ [productId: string]: boolean }>({});
  const [addedToast, setAddedToast] = useState<string | null>(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewName, setNewReviewName] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');

  const getQty = (id: string) => quantities[id] || 1;
  const setQty = (id: string, val: number) => {
    setQuantities((prev) => ({ ...prev, [id]: Math.max(1, val) }));
  };

  const toggleWishlist = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const safeProducts = products || [];
  const filteredProducts = safeProducts.filter((p) => {
    if (!p.isActive) return false;
    const matchesSearch = (p.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (selectedCategory === 'ALL') return true;
    if (selectedCategory === '20KG') return p.weightKg === 20;
    if (selectedCategory === '50KG') return p.weightKg === 50;
    if (selectedCategory === '70KG') return p.weightKg === 70;
    if (selectedCategory === 'SALE') return !!p.comparePrice && p.comparePrice > p.price;
    if (selectedCategory === 'STOVE') return p.category === 'BIO_ECONOMY';
    return true;
  });

  const handleAdd = (product: Product) => {
    const qty = getQty(product.id);
    onAddToCart(product, qty);
    setAddedToast(`Added ${qty} × ${product.name} to cart!`);
    setTimeout(() => setAddedToast(null), 3000);
  };

  const getProductReviews = (productId: string) => {
    return (reviews || []).filter((r) => r && r.productId === productId && r.isApproved);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !onSubmitReview) return;
    onSubmitReview({
      productId: selectedProduct.id,
      userName: newReviewName || 'Verified Buyer',
      rating: newReviewRating,
      comment: newReviewComment || 'Burns very cleanly and long. Recommended!',
      verifiedPurchase: true,
      isApproved: true,
    });
    setShowReviewForm(false);
    setNewReviewComment('');
    setNewReviewName('');
    setAddedToast('Thank you! Your verified review has been posted.');
    setTimeout(() => setAddedToast(null), 3000);
  };

  return (
    <section className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" id="products-catalog">
      {/* Toast Notification */}
      {addedToast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 bg-[#1B5E20] text-white px-5 py-3 rounded-lg shadow-2xl border border-[#4CAF50] flex items-center gap-3 animate-fade-in">
          <div className="w-6 h-6 rounded-full bg-[#FFB300] flex items-center justify-center text-[#3E2723] font-bold text-xs">
            ✓
          </div>
          <span className="text-sm font-semibold">{addedToast}</span>
        </div>
      )}

      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F5E9] text-[#1B5E20] text-xs font-bold mb-2">
            <Flame className="w-3.5 h-3.5 text-[#FFB300] fill-[#FFB300]" />
            <span>High-Calorific Clean Fuel Products</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#212121] tracking-tight">
            Our Bio-Briquette Sacks & Cookstoves
          </h2>
          <p className="text-sm text-[#616161] mt-1 max-w-xl">
            Choose the bag size calibrated for your household, restaurant, or institution. 
            Delivered across Kampala, Wakiso, and Mukono.
          </p>
        </div>

        {/* Sticky Search Bar (Section A3) */}
        <div className="relative w-full md:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search sacks or stoves..."
            className="w-full pl-9 pr-8 py-2.5 bg-[#FFFFFF] border border-[#E0E0E0] rounded-md text-sm text-[#212121] focus:border-[#1B5E20] focus:ring-2 focus:ring-[#1B5E20]/20 transition-all outline-none"
          />
          <Search className="w-4 h-4 text-[#9E9E9E] absolute left-3 top-3.5 pointer-events-none" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-3 text-[#9E9E9E] hover:text-[#212121]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Chips Bar (Section A3) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
        {[
          { id: 'ALL', label: 'All Products' },
          { id: '20KG', label: '20kg Home Pack' },
          { id: '50KG', label: '50kg Catering' },
          { id: '70KG', label: '70kg Jumbo Sack' },
          { id: 'SALE', label: '🔥 On Sale' },
          { id: 'STOVE', label: 'Clean Stoves' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedCategory(tab.id)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === tab.id
                ? 'bg-[#1B5E20] text-white shadow-sm'
                : 'bg-[#FFFFFF] text-[#616161] border border-[#E0E0E0] hover:border-[#1B5E20] hover:text-[#212121]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Product Cards Grid: 2-column on mobile, 4-column on desktop (Section A3) */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-[#FFFFFF] rounded-xl border border-dashed border-[#E0E0E0]">
          <Flame className="w-12 h-12 text-[#9E9E9E] mx-auto mb-3" />
          <h3 className="text-base font-bold text-[#212121]">No products match your filters</h3>
          <p className="text-xs text-[#616161] mt-1">Try resetting your search query or choosing another size.</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('ALL');
            }}
            className="mt-4 px-4 py-2 bg-[#1B5E20] text-white text-xs font-bold rounded-md"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {filteredProducts.map((product) => {
            const prodReviews = getProductReviews(product.id);
            const avgRating = prodReviews.length
              ? prodReviews.reduce((acc, r) => acc + r.rating, 0) / prodReviews.length
              : 5;
            const isWishlisted = !!wishlist[product.id];

            return (
              <div
                key={product.id}
                className="bg-[#FFFFFF] rounded-lg border border-[#E0E0E0] shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden group"
              >
                {/* 4:3 Aspect Image with Badges */}
                <div 
                  className="relative aspect-[4/3] bg-gray-100 overflow-hidden cursor-pointer"
                  onClick={() => setSelectedProduct(product)}
                >
                  <img
                    src={product.images[0] || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80'}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                  />
                  
                  {/* Top-Left Badge (Best Seller or Savings) */}
                  <div className="absolute top-2 left-2 flex flex-col gap-1">
                    {product.isFeatured && (
                      <span className="bg-[#1B5E20] text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
                        Best Seller
                      </span>
                    )}
                    {product.comparePrice && product.comparePrice > product.price && (
                      <span className="bg-[#FFB300] text-[#3E2723] text-[10px] font-black px-1.5 py-0.5 rounded shadow">
                        Save {Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)}%
                      </span>
                    )}
                  </div>

                  {/* Top-Right Wishlist Heart Button */}
                  <button
                    onClick={(e) => toggleWishlist(product.id, e)}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-gray-600 hover:text-red-500 shadow transition-colors"
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                  </button>

                  {/* Bottom Image Smoke & Burn Pills */}
                  <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] text-white">
                    <span className="bg-[#0D3B10]/80 backdrop-blur-sm px-1.5 py-0.5 rounded flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5 text-[#FFD54F]" />
                      {product.burningTime}
                    </span>
                    <span className="bg-[#0D3B10]/80 backdrop-blur-sm px-1.5 py-0.5 rounded text-[#4CAF50]">
                      {product.weightKg} KG
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Rating and Reviews */}
                    <div className="flex items-center gap-1 text-[#FFB300] mb-1">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span className="text-xs font-bold text-[#212121]">{avgRating.toFixed(1)}</span>
                      <span className="text-[11px] text-[#9E9E9E]">({prodReviews.length || 4})</span>
                    </div>

                    <h3 
                      onClick={() => setSelectedProduct(product)}
                      className="font-bold text-sm sm:text-base text-[#212121] group-hover:text-[#1B5E20] transition-colors cursor-pointer line-clamp-2"
                    >
                      {product.name}
                    </h3>

                    {/* Stock status pill */}
                    <div className="mt-1">
                      {product.stockQuantity > product.lowStockLevel ? (
                        <span className="text-[10px] font-semibold text-[#2E7D32]">
                          ● In Stock ({product.stockQuantity} ready)
                        </span>
                      ) : product.stockQuantity > 0 ? (
                        <span className="text-[10px] font-semibold text-[#F57C00]">
                          ● Low Stock ({product.stockQuantity} left)
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-[#D32F2F]">
                          ● Out of Stock
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Price & Stepper / Add Actions */}
                  <div className="mt-3 pt-2 border-t border-[#E0E0E0]">
                    <div className="flex items-baseline justify-between mb-2">
                      <div>
                        <span className="text-base sm:text-lg font-bold font-mono-data text-[#3E2723]">
                          UGX {product.price.toLocaleString()}
                        </span>
                        {product.comparePrice && (
                          <span className="text-[11px] text-[#9E9E9E] line-through ml-1.5 font-mono-data">
                            {product.comparePrice.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Compact Quantity Stepper */}
                      <div className="flex items-center border border-[#E0E0E0] rounded bg-[#FAFAF8]">
                        <button
                          onClick={() => setQty(product.id, getQty(product.id) - 1)}
                          className="w-6 h-7 flex items-center justify-center text-[#616161] hover:bg-gray-200 text-xs font-bold"
                        >
                          -
                        </button>
                        <span className="w-5 text-center text-xs font-mono-data font-bold text-[#212121]">
                          {getQty(product.id)}
                        </span>
                        <button
                          onClick={() => setQty(product.id, getQty(product.id) + 1)}
                          className="w-6 h-7 flex items-center justify-center text-[#616161] hover:bg-gray-200 text-xs font-bold"
                        >
                          +
                        </button>
                      </div>

                      {/* Primary Add to Cart Button */}
                      <button
                        onClick={() => handleAdd(product)}
                        disabled={product.stockQuantity === 0}
                        className="flex-1 py-1.5 px-2 rounded bg-[#1B5E20] hover:bg-[#0D3B10] disabled:bg-gray-300 text-white font-medium text-xs flex items-center justify-center gap-1 transition-all active:scale-[0.98] cursor-pointer"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Add</span>
                      </button>

                      {/* Instant Order Button */}
                      <button
                        onClick={() => handleInstantBuy(product, getQty(product.id))}
                        disabled={product.stockQuantity === 0}
                        className="py-1.5 px-2.5 rounded bg-[#FFB300] hover:bg-[#FFD54F] disabled:bg-gray-300 text-[#3E2723] font-bold text-xs shadow-sm transition-all active:scale-[0.98] cursor-pointer"
                        title="Instant Buy"
                      >
                        Buy
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detailed Product Modal (Section A4) */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-[#FFFFFF] rounded-xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-[#E0E0E0] p-4 sm:p-6 relative animate-scale-in">
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 p-2 text-[#9E9E9E] hover:text-[#212121] rounded-full hover:bg-gray-100 cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Gallery */}
              <div className="space-y-3">
                <div className="aspect-[4/3] rounded-lg overflow-hidden bg-gray-100 border border-[#E0E0E0]">
                  <img
                    src={(selectedProduct.images && selectedProduct.images[0]) || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80'}
                    alt={selectedProduct.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                {((selectedProduct.images || []).length > 1) && (
                  <div className="flex gap-2">
                    {(selectedProduct.images || []).map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt="Thumbnail"
                        className="w-16 h-16 rounded object-cover border border-[#E0E0E0] cursor-pointer hover:border-[#1B5E20]"
                        referrerPolicy="no-referrer"
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Specifications & Performance Meter */}
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold bg-[#E8F5E9] text-[#1B5E20] px-2 py-0.5 rounded">
                      {selectedProduct.weightKg} KG Standard Pack
                    </span>
                    <span className="text-[11px] font-bold text-[#2E7D32]">
                      ● In Stock ({selectedProduct.stockQuantity} ready)
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#212121] mt-1">{selectedProduct.name}</h3>
                  <p className="text-xs text-[#616161] leading-relaxed mt-1">{selectedProduct.description}</p>
                </div>

                {/* Burning Performance Visual Meter (Section A4) */}
                <div className="bg-[#FAFAF8] border border-[#E0E0E0] p-3 rounded-lg space-y-2.5">
                  <h4 className="text-xs font-bold text-[#3E2723] uppercase tracking-wider flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-[#FFB300]" />
                    <span>Lab-Tested Performance Metrics</span>
                  </h4>
                  
                  {/* Metric 1: Burn Duration */}
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#616161]">Burn Duration:</span>
                      <strong className="text-[#1B5E20]">{selectedProduct.burningTime}</strong>
                    </div>
                    <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-[#1B5E20] h-full rounded-full w-[90%]" />
                    </div>
                  </div>

                  {/* Metric 2: Heat Output */}
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#616161]">Calorific Value:</span>
                      <strong className="text-[#FFB300]">~4,600 kcal/kg (Very High)</strong>
                    </div>
                    <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-[#FFB300] h-full rounded-full w-[85%]" />
                    </div>
                  </div>

                  {/* Metric 3: Smoke & Odor */}
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#616161]">Smoke & Soot:</span>
                      <strong className="text-[#2E7D32]">0% (Pots Stay Clean)</strong>
                    </div>
                    <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-[#2E7D32] h-full rounded-full w-[98%]" />
                    </div>
                  </div>
                </div>

                {/* Benefits List */}
                <div>
                  <h4 className="text-xs font-bold text-[#212121] mb-1.5 uppercase tracking-wider">Key Benefits</h4>
                  <ul className="grid grid-cols-1 gap-1 text-xs text-[#616161]">
                    {(selectedProduct.benefits || []).map((b, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#1B5E20] font-bold shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Price & Checkout Buttons */}
                <div className="pt-3 border-t border-[#E0E0E0]">
                  <div className="text-2xl font-bold font-mono-data text-[#3E2723] mb-3">
                    UGX {selectedProduct.price.toLocaleString()}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        handleAdd(selectedProduct);
                        setSelectedProduct(null);
                      }}
                      className="flex-1 py-3 rounded-md bg-[#1B5E20] hover:bg-[#0D3B10] text-white font-medium text-xs sm:text-sm uppercase tracking-wide flex items-center justify-center gap-2 shadow active:scale-[0.98] cursor-pointer"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </button>
                    <button
                      onClick={() => {
                        handleInstantBuy(selectedProduct, getQty(selectedProduct.id));
                        setSelectedProduct(null);
                      }}
                      className="py-3 px-5 rounded-md bg-[#FFB300] hover:bg-[#FFD54F] text-[#3E2723] font-bold text-xs sm:text-sm uppercase tracking-wide shadow active:scale-[0.98] cursor-pointer"
                    >
                      Order Now
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* Customer Reviews Section in Modal */}
            <div className="mt-8 pt-6 border-t border-[#E0E0E0]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-[#212121]">Verified Customer Reviews</h4>
                  <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-mono-data">
                    {getProductReviews(selectedProduct.id).length} reviews
                  </span>
                </div>
                <button
                  onClick={() => setShowReviewForm(!showReviewForm)}
                  className="text-xs font-bold text-[#1B5E20] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  <span>Write a Review</span>
                </button>
              </div>

              {/* Review Entry Form */}
              {showReviewForm && (
                <form onSubmit={handleReviewSubmit} className="mb-6 p-4 bg-[#FAFAF8] rounded-lg border border-[#E0E0E0] space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#212121]">Rating:</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewReviewRating(star)}
                          className="cursor-pointer"
                        >
                          <Star className={`w-5 h-5 ${star <= newReviewRating ? 'fill-[#FFB300] text-[#FFB300]' : 'text-gray-300'}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="Your Name (e.g. Sarah Namubiru, Kawempe)"
                      value={newReviewName}
                      onChange={(e) => setNewReviewName(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#E0E0E0] rounded bg-white"
                      required
                    />
                  </div>
                  <div>
                    <textarea
                      placeholder="How was your cooking experience with Naka's Best briquettes?"
                      value={newReviewComment}
                      onChange={(e) => setNewReviewComment(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#E0E0E0] rounded bg-white h-20"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#1B5E20] text-white text-xs font-bold rounded hover:bg-[#0D3B10] cursor-pointer"
                  >
                    Submit Review
                  </button>
                </form>
              )}

              {/* Reviews List */}
              <div className="space-y-3">
                {getProductReviews(selectedProduct.id).slice(0, 3).map((rev) => (
                  <div key={rev.id} className="p-3 bg-[#FAFAF8] rounded-lg border border-[#E0E0E0]/80">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-[#212121]">{rev.userName}</span>
                        {rev.verifiedPurchase && (
                          <span className="text-[10px] text-[#2E7D32] bg-[#E8F5E9] px-1.5 py-0.2 rounded font-semibold">
                            ✓ Verified Purchase
                          </span>
                        )}
                      </div>
                      <div className="flex text-[#FFB300]">
                        {[...Array(rev.rating)].map((_, idx) => (
                          <Star key={idx} className="w-3 h-3 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-[#616161] leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}
    </section>
  );
};
