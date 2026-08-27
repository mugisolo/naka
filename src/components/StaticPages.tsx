import React, { useState } from 'react';
import { 
  Flame, 
  TreePine, 
  ShieldCheck, 
  Coins, 
  Building2, 
  Sparkles, 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  CheckCircle2,
  Send,
  School
} from 'lucide-react';

interface StaticPagesProps {
  activePage: 'about' | 'why' | 'contact';
  onNavigateToStore: () => void;
  onNavigateToCalculator: () => void;
  onRequestSchoolDemo: (demoData: any) => void;
}

export const StaticPages: React.FC<StaticPagesProps> = ({
  activePage,
  onNavigateToStore,
  onNavigateToCalculator,
  onRequestSchoolDemo,
}) => {
  const [contactForm, setContactForm] = useState({
    name: '',
    phone: '',
    email: '',
    subject: 'General Inquiry',
    message: '',
  });
  const [submittedMessage, setSubmittedMessage] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.phone || !contactForm.message) return;
    setSubmittedMessage(true);
    setTimeout(() => {
      setSubmittedMessage(false);
      setContactForm({ name: '', phone: '', email: '', subject: 'General Inquiry', message: '' });
      alert('Thank you for contacting Naka’s Best. Our team will call you back within 15 minutes.');
    }, 1200);
  };

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-12">
      {/* WHY NAKA'S BEST & COMPARISON */}
      {(activePage === 'why' || activePage === 'about') && (
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold mb-2">
              <Flame className="w-3.5 h-3.5 text-amber-600" />
              <span>Bio-Economy Science & Engineering</span>
            </div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">
              Why Switch to Naka’s Best Premium Briquettes?
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-2">
              Uganda's premier circular agro-waste bio-fuel engineered to replace toxic lump charcoal and cut kitchen operating expenses in half.
            </p>
          </div>

          {/* Comparison Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Traditional Charcoal Card */}
            <div className="bg-rose-50/70 border border-rose-200 rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-rose-200">
                <h3 className="font-extrabold text-rose-950 text-lg">Traditional Lump Charcoal</h3>
                <span className="text-xs font-bold text-rose-700 bg-rose-200/60 px-2.5 py-0.5 rounded-full">
                  High Cost & Deforestation
                </span>
              </div>
              <ul className="space-y-2.5 text-xs text-rose-900">
                <li className="flex items-start gap-2">
                  <span className="text-rose-600 font-bold shrink-0">✕</span>
                  <span><strong>Burns fast (1.5 - 2 hrs max)</strong>: Requires frequent refilling and constant fan fanning.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-600 font-bold shrink-0">✕</span>
                  <span><strong>Heavy toxic black smoke</strong>: Leaves black soot on pots and causes chronic coughs and eye irritation.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-600 font-bold shrink-0">✕</span>
                  <span><strong>Over 20% waste dust</strong>: 1 out of every 5 bags crumbles into useless black powder at the bottom.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-600 font-bold shrink-0">✕</span>
                  <span><strong>Destroys Ugandan indigenous trees</strong>: Fuels rapid deforestation in Northern and Western Uganda.</span>
                </li>
              </ul>
            </div>

            {/* Naka's Best Premium Card */}
            <div className="bg-emerald-950 text-white rounded-3xl p-6 space-y-4 border border-emerald-800 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-amber-500 text-emerald-950 text-[10px] font-black uppercase px-3 py-1 rounded-bl-xl">
                Superior Clean Fuel
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-emerald-800">
                <h3 className="font-extrabold text-amber-300 text-lg">Naka’s Best Bio-Briquettes</h3>
                <span className="text-xs font-bold text-emerald-950 bg-amber-400 px-2.5 py-0.5 rounded-full">
                  48% Real Savings
                </span>
              </div>
              <ul className="space-y-2.5 text-xs text-emerald-100">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 font-bold shrink-0 mt-0.5" />
                  <span><strong>4 to 10 Hours Non-Stop Heat</strong>: High-density extrusion yields steady, continuous embers.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 font-bold shrink-0 mt-0.5" />
                  <span><strong>0% Toxic Smoke & Odorless</strong>: Cook indoors safely; keep kitchen walls and pots sparkling clean.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 font-bold shrink-0 mt-0.5" />
                  <span><strong>Zero Crumble & Under 4% Ash</strong>: 100% of every bag is usable energy down to the last piece.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 font-bold shrink-0 mt-0.5" />
                  <span><strong>Circular Bio-Economy</strong>: 100% crafted from agro-waste (coffee husks, sawdust & bagasse).</span>
                </li>
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* ABOUT COMPANY & IMPACT */}
      {activePage === 'about' && (
        <section className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm space-y-6">
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
              About B.E.S.T Bio-Economy Solutions & Technologies Ltd
            </span>
            <h3 className="text-2xl font-black text-gray-900">
              Transforming Uganda's Energy Landscape Through Clean Innovation
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Headquartered in Kawempe Industrial Zone, Kampala, <strong>Naka's Best Premium Briquettes</strong> was founded to solve two critical national crises: spiraling household cooking fuel costs and the catastrophic deforestation of Uganda's indigenous forests.
            </p>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              We aggregate agricultural waste from coffee millers in Bugisu, timber sawmills in Namanve, and sugar cane estates in Lugazi, compressing them with organic cassava starch into premium, high-calorific briquettes that burn hotter and longer than lump charcoal.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-gray-100">
            <div className="bg-emerald-50 p-4 rounded-2xl text-center">
              <TreePine className="w-6 h-6 text-emerald-700 mx-auto mb-1" />
              <p className="text-lg font-black text-emerald-950">1,200+ Tons</p>
              <p className="text-[11px] text-emerald-800 font-semibold">Indigenous Wood Conserved</p>
            </div>
            <div className="bg-amber-50 p-4 rounded-2xl text-center">
              <Coins className="w-6 h-6 text-amber-700 mx-auto mb-1" />
              <p className="text-lg font-black text-amber-950">48% Saved</p>
              <p className="text-[11px] text-amber-800 font-semibold">Average Kitchen Energy Budget</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-2xl text-center">
              <Building2 className="w-6 h-6 text-blue-700 mx-auto mb-1" />
              <p className="text-lg font-black text-blue-950">45+ Institutions</p>
              <p className="text-[11px] text-blue-800 font-semibold">Schools & Restaurants Supplied</p>
            </div>
          </div>
        </section>
      )}

      {/* CONTACT & CUSTOMER SUPPORT */}
      {activePage === 'contact' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Contact Info */}
          <div className="lg:col-span-5 bg-emerald-950 text-white rounded-3xl p-8 border border-emerald-800 space-y-6">
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">
                Direct Sales & Dispatch Desk
              </span>
              <h3 className="text-2xl font-black mt-1">Get in Touch with Us</h3>
              <p className="text-xs text-emerald-200 mt-2">
                Order bulk bags, request a school trial demo, or inquire about wholesale distributorships.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">Direct Phone Hotlines & WhatsApp:</p>
                  <p className="text-emerald-200">+256 702 119 883 / +256 774 220 914</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">Official Commercial Email:</p>
                  <p className="text-emerald-200">bioeconomyst@gmail.com</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">Factory & Operations HQ:</p>
                  <p className="text-emerald-200">Plot 88 Bio-Energy Way, Kawempe Industrial Zone, Kampala, Uganda</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">Dispatch & Loading Hours:</p>
                  <p className="text-emerald-200">Monday - Saturday: 6:30 AM - 7:00 PM</p>
                </div>
              </div>
            </div>

            <div className="bg-emerald-900/80 p-4 rounded-2xl border border-emerald-700 text-xs">
              <p className="text-amber-300 font-bold flex items-center gap-1 mb-1">
                <School className="w-4 h-4" /> Boarding School Energy Audits
              </p>
              <p className="text-emerald-200 text-[11px]">
                We provide free on-site energy audits and trial 70kg bags for Ugandan secondary school bursars and kitchen heads.
              </p>
            </div>
          </div>

          {/* Right Contact Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-200 p-8 shadow-sm">
            <h3 className="text-xl font-bold text-gray-900 mb-1">Send Us a Direct Message</h3>
            <p className="text-xs text-gray-500 mb-6">Our sales representative will respond within minutes.</p>

            <form onSubmit={handleContactSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Grace Kyomugisha"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Phone Number (MoMo / WhatsApp) *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+256 700 000 000"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="name@email.com"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Subject / Requirement</label>
                <select
                  value={contactForm.subject}
                  onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  className="w-full px-3.5 py-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-700"
                >
                  <option value="General Inquiry">General Product Inquiry</option>
                  <option value="School Trial Demo">Boarding School Trial Demo Request</option>
                  <option value="Restaurant Bulk Supply">Restaurant / Hotel Bulk Contract</option>
                  <option value="Distributor Application">Wholesale Distributorship Inquiry</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Your Message *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Tell us about your daily fuel requirements, bag sizes needed, or delivery location in Uganda..."
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <button
                type="submit"
                disabled={submittedMessage}
                className="w-full py-3 bg-emerald-900 hover:bg-emerald-800 text-amber-300 font-extrabold text-sm rounded-xl shadow flex items-center justify-center gap-2 transition-transform hover:scale-105"
              >
                <Send className="w-4 h-4" />
                <span>{submittedMessage ? 'Sending...' : 'Send Message to Naka Sales Team'}</span>
              </button>
            </form>
          </div>
        </section>
      )}
    </div>
  );
};
