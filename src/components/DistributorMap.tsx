import React, { useState } from 'react';
import { Distributor } from '../types';
import { MapPin, Phone, Mail, Clock, Store, CheckCircle, Search, Sparkles, Navigation, UserPlus, X } from 'lucide-react';

interface DistributorMapProps {
  distributors?: Distributor[];
  onRegisterDistributor?: (distributorData: any) => void;
  onApplyDistributor?: (formData: any) => void;
}

export const DistributorMap: React.FC<DistributorMapProps> = ({
  distributors = [],
  onRegisterDistributor,
  onApplyDistributor,
}) => {
  const safeDistributors = distributors || [];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistributor, setSelectedDistributor] = useState<Distributor | null>(safeDistributors[0] || null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [regForm, setRegForm] = useState({
    name: '',
    phone: '',
    email: '',
    location: '',
    gpsLat: 0.3476,
    gpsLng: 32.5825,
    initialStockRequest: '50 Bags',
    businessType: 'Retail Store & Gas Agency',
  });

  const filteredDistributors = safeDistributors.filter(
    (d) =>
      d &&
      d.isActive &&
      ((d.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (d.location || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (d.phone || '').includes(searchQuery))
  );

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.name || !regForm.phone || !regForm.location) return;

    const data = {
      name: regForm.name,
      phone: regForm.phone,
      email: regForm.email,
      location: regForm.location,
      gpsLat: regForm.gpsLat,
      gpsLng: regForm.gpsLng,
      stock: { 'prod-20kg': 20, 'prod-50kg': 10 },
      isActive: true,
      registrationFee: 250000,
      openingHours: 'Mon - Sat: 8:00 AM - 7:00 PM',
    };

    if (onRegisterDistributor) onRegisterDistributor(data);
    if (onApplyDistributor) onApplyDistributor(data);

    setShowRegisterModal(false);
    alert(`Distributor "${regForm.name}" registered successfully! Welcome to the Naka's Best distribution network.`);
  };

  return (
    <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" id="distributor-locator">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold mb-2">
            <Store className="w-3.5 h-3.5 text-emerald-700" />
            <span>Authorized Bio-Briquette Depots</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Find Naka’s Best Near You
          </h2>
          <p className="text-sm text-gray-600 mt-1 max-w-xl">
            Locate official authorized sales points, fuel stockists, and franchise hubs across Kampala, Wakiso, Mukono, Entebbe, and Jinja for instant pick-up.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowRegisterModal(true)}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-emerald-950 font-black text-xs sm:text-sm shadow flex items-center gap-1.5 transition-transform hover:scale-105"
          >
            <UserPlus className="w-4 h-4" />
            <span>Become a Distributor</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6 max-w-lg">
        <div className="relative">
          <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by area (e.g. Nakawa, Wakiso, Mukono, Jinja, Entebbe)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 outline-none shadow-sm"
          />
        </div>
      </div>

      {/* Map & List Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive List */}
        <div className="lg:col-span-5 space-y-3 max-h-[600px] overflow-y-auto pr-1">
          {filteredDistributors.map((dist) => {
            const isSelected = selectedDistributor?.id === dist.id;
            return (
              <div
                key={dist.id}
                onClick={() => setSelectedDistributor(dist)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-900 text-white border-emerald-700 shadow-md ring-2 ring-amber-400'
                    : 'bg-white text-gray-800 border-gray-200 hover:border-emerald-400 hover:shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className={`font-bold text-sm sm:text-base ${isSelected ? 'text-white' : 'text-gray-900'}`}>
                        {dist.name}
                      </h4>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${isSelected ? 'bg-amber-400 text-emerald-950' : 'bg-emerald-100 text-emerald-900'}`}>
                        Verified Depot
                      </span>
                    </div>

                    <p className={`text-xs flex items-center gap-1.5 ${isSelected ? 'text-emerald-200' : 'text-gray-600'}`}>
                      <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{dist.location}</span>
                    </p>

                    {dist.openingHours && (
                      <p className={`text-xs flex items-center gap-1.5 ${isSelected ? 'text-emerald-300' : 'text-gray-500'}`}>
                        <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{dist.openingHours}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Stock Status Badges */}
                <div className="mt-3 pt-2 border-t border-gray-200/40 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-[11px] font-semibold">Stock in Depot:</span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-black ${isSelected ? 'bg-emerald-950 text-amber-300' : 'bg-emerald-50 text-emerald-900'}`}>
                      {(Object.values(dist.stock || {}) as number[]).reduce((a: number, b: number) => a + Number(b), 0)} Sacks Ready
                    </span>
                  </div>

                  <a
                    href={`tel:${dist.phone}`}
                    onClick={(e) => e.stopPropagation()}
                    className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                      isSelected
                        ? 'bg-amber-400 hover:bg-amber-300 text-emerald-950'
                        : 'bg-emerald-900 hover:bg-emerald-800 text-white'
                    }`}
                  >
                    <Phone className="w-3 h-3" />
                    <span>Call Store</span>
                  </a>
                </div>
              </div>
            );
          })}

          {filteredDistributors.length === 0 && (
            <div className="p-8 text-center bg-white rounded-2xl border border-gray-200 text-gray-500">
              <MapPin className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="font-semibold text-sm">No distributors found in this area.</p>
              <p className="text-xs text-gray-400 mt-1">We deliver directly from our Kawempe factory to anywhere in Uganda!</p>
            </div>
          )}
        </div>

        {/* Right: Interactive Geographic Map Canvas */}
        <div className="lg:col-span-7 bg-emerald-950 rounded-2xl border border-emerald-800 p-6 flex flex-col justify-between relative overflow-hidden text-white min-h-[420px]">
          {/* Simulated Uganda / Greater Kampala Map Interface */}
          <div className="relative flex-1 rounded-xl bg-emerald-900/80 border border-emerald-700/60 p-4 overflow-hidden flex flex-col justify-between">
            {/* Map Controls */}
            <div className="flex items-center justify-between text-xs z-10">
              <span className="bg-emerald-950/90 px-3 py-1 rounded-lg font-bold text-amber-300 border border-emerald-700">
                Uganda Hub Map • Central Region
              </span>
              <span className="bg-emerald-950/90 px-3 py-1 rounded-lg text-emerald-200 border border-emerald-700">
                Factory: Kawempe Industrial Zone
              </span>
            </div>

            {/* Visual Pin Markers */}
            <div className="relative my-10 h-64 w-full flex items-center justify-center">
              {/* Central Factory Icon */}
              <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center group cursor-pointer">
                <div className="w-10 h-10 bg-amber-500 text-emerald-950 rounded-full flex items-center justify-center font-black shadow-lg ring-4 ring-amber-400/40 animate-pulse">
                  ★
                </div>
                <span className="text-[10px] bg-black/80 px-2 py-0.5 rounded text-amber-300 font-bold block mt-1">
                  Factory HQ (Kawempe)
                </span>
              </div>

              {/* Distributor Markers */}
              {safeDistributors.map((d, index) => {
                const offsets = [
                  { top: '20%', left: '70%' }, // Nakawa
                  { top: '30%', left: '25%' }, // Wakiso
                  { top: '75%', left: '40%' }, // Entebbe
                  { top: '25%', left: '85%' }, // Mukono
                  { top: '15%', left: '92%' }, // Jinja
                ];
                const pos = offsets[index % offsets.length];
                const isCur = selectedDistributor?.id === d.id;

                return (
                  <div
                    key={d.id}
                    onClick={() => setSelectedDistributor(d)}
                    style={{ top: pos.top, left: pos.left }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 text-center cursor-pointer transition-transform ${isCur ? 'scale-125 z-20' : 'hover:scale-110'}`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black shadow-md ${isCur ? 'bg-amber-400 text-emerald-950 ring-4 ring-amber-400/50' : 'bg-emerald-700 text-white border border-emerald-400'}`}>
                      <MapPin className="w-4 h-4" />
                    </div>
                    <span className="text-[9px] bg-emerald-950/90 px-1.5 py-0.5 rounded text-white font-bold block mt-0.5 whitespace-nowrap">
                      {d.name.split('-')[0].trim()}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Selected Depot Detail Ribbon */}
            {selectedDistributor && (
              <div className="bg-emerald-950/95 border border-emerald-700 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 z-10">
                <div>
                  <p className="text-xs text-amber-400 font-bold uppercase tracking-wider">Selected Distribution Depot</p>
                  <h4 className="text-base font-bold text-white">{selectedDistributor.name}</h4>
                  <p className="text-xs text-emerald-200">{selectedDistributor.location}</p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${selectedDistributor.phone}`}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-emerald-950 font-extrabold text-xs flex items-center gap-1 shadow"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{selectedDistributor.phone}</span>
                  </a>
                  <a
                    href={`https://maps.google.com/?q=${selectedDistributor.location}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1"
                  >
                    <Navigation className="w-3.5 h-3.5 text-amber-300" />
                    <span>Directions</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Become a Distributor Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 relative">
            <button
              onClick={() => setShowRegisterModal(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                Wholesale Franchise Partnership
              </span>
              <h3 className="text-xl font-bold text-gray-900 mt-2">
                Join Naka’s Best Distribution Network
              </h3>
              <p className="text-xs text-gray-600 mt-1">
                Earn steady income retailing high-demand bio-briquettes to households, food vendors, and institutions.
              </p>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Business / Outlet Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Masaka Clean Fuels Mart"
                  value={regForm.name}
                  onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-1 focus:ring-emerald-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Phone Number (MoMo) *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+256 700 000 000"
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="distributor@gmail.com"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Store Physical Location & District *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Main Street, Masaka City near TotalEnergies"
                  value={regForm.location}
                  onChange={(e) => setRegForm({ ...regForm, location: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-1 focus:ring-emerald-700"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Initial Stock Intake</label>
                <select
                  value={regForm.initialStockRequest}
                  onChange={(e) => setRegForm({ ...regForm, initialStockRequest: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-1 focus:ring-emerald-700"
                >
                  <option value="30 Bags (Starter)">30 Sacks Mixed (Starter Depot)</option>
                  <option value="50 Bags (Standard)">50 Sacks (Commercial Depot)</option>
                  <option value="100+ Bags (Wholesale)">100+ Sacks (District Wholesaler)</option>
                </select>
              </div>

              <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-lg text-amber-900">
                <p className="font-bold">Distributor Perks:</p>
                <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-amber-800">
                  <li>20% - 28% wholesale discount margin on all bag sizes.</li>
                  <li>Direct factory truck drop-off at your store.</li>
                  <li>Free branded outdoor banner and promotional flyers.</li>
                </ul>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="px-4 py-2 border rounded-lg font-bold text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-900 hover:bg-emerald-800 text-amber-300 font-extrabold rounded-lg shadow"
                >
                  Submit Registration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
