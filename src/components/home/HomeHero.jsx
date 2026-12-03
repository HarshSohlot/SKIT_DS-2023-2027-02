import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useFoodData } from '../../context/FoodDataContext';
import { MEDIA_ASSETS } from '../../data/mediaAssets';
import {
  ArrowRight,
  Search,
  HeartHandshake,
  CheckCircle2,
  MapPin,
  Clock
} from 'lucide-react';

/**
 * CareKart Homepage Hero Section (100% Complete Design)
 * Features split visual hero with authentic food-sharing photography, live search, and impact ribbon.
 */
export const HomeHero = ({ searchQuery, onSearchChange, onExploreSurplus }) => {
  const { isAuthenticated, user } = useAuth();
  const { metrics, listings } = useFoodData();

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'DONOR') return '/donor/dashboard';
    if (user.role === 'RECEIVER') return '/receiver/dashboard';
    return '/admin/dashboard';
  };

  const activeSurplusCount = listings.filter((l) => l.status === 'AVAILABLE').length;

  return (
    <section className="relative overflow-hidden pt-8 pb-14 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20">
      {/* Subtle Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-emerald-100/50 via-teal-50/30 to-transparent blur-3xl -z-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

        {/* Split Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Content Column */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold shadow-xs">
              <HeartHandshake className="w-4 h-4 text-emerald-600" />
              <span>Jaipur Community Food Sharing Network</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-[1.12]">
              Share Surplus Food, Bring <span className="bg-gradient-to-r from-emerald-700 via-teal-600 to-emerald-600 bg-clip-text text-transparent">Warmth &amp; Hope</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0 font-medium">
              <strong>CareKart</strong> connects restaurants, college messes, and caterers with verified local NGOs and shelters across Jaipur—ensuring fresh cooked meals nourish families instead of going to waste.
            </p>

            {/* Search Input */}
            <div className="max-w-2xl mx-auto lg:mx-0">
              <div className="relative bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-200/80 p-2 flex flex-col sm:flex-row items-center gap-2">
                <div className="relative flex-1 w-full flex items-center pl-3">
                  <Search className="w-5 h-5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="Search food or Jaipur area (e.g. Jagatpura, Biryani, Malviya Nagar)..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="w-full pl-3 pr-4 py-2.5 bg-transparent text-sm font-medium text-slate-800 outline-hidden placeholder:text-slate-400"
                  />
                </div>

                <button
                  onClick={onExploreSurplus}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-700/20 active:scale-95 transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
                >
                  <span>View {activeSurplusCount} Active Listings</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-3 text-xs text-slate-500">
                <span className="font-semibold text-slate-400">Popular Areas:</span>
                {['Jagatpura', 'Malviya Nagar', 'Mansarovar', 'Vaishali Nagar'].map((hub) => (
                  <button
                    key={hub}
                    onClick={() => onSearchChange(hub)}
                    className="px-2.5 py-0.5 rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 font-medium transition-colors cursor-pointer"
                  >
                    {hub}
                  </button>
                ))}
              </div>
            </div>

            {/* Dual CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
              {isAuthenticated ? (
                <Link
                  to={getDashboardLink()}
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-lg shadow-emerald-700/20 flex items-center justify-center gap-2 transition-all"
                >
                  <span>Open My Dashboard ({user?.role})</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-lg shadow-emerald-700/20 flex items-center justify-center gap-2 transition-all"
                  >
                    <span>Join as Donor / NGO Partner</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/login"
                    className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-black text-sm shadow-xs flex items-center justify-center gap-2 transition-all"
                  >
                    <span>Sign In</span>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Right Hero Photography Showcase */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-emerald-950/15 border-4 border-white aspect-[4/3] lg:aspect-[4/4.2] bg-slate-100">
              <img
                src={MEDIA_ASSETS.heroFoodSharing}
                alt="Fresh cooked Indian dishes prepared for sharing across Jaipur"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />

              {/* Floating Live Pickup Card */}
              <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/60 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-900">Verified Fresh Meals</p>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-emerald-600" />
                      <span>Active across 4 Jaipur zones</span>
                    </p>
                  </div>
                </div>
                <span className="shrink-0 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center gap-1">
                  <Clock className="w-3 h-3" /> &lt; 45m Pickup
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Redistribution Impact Ribbon */}
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-white/95 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-lg shadow-slate-200/40">
            <div className="text-center space-y-1">
              <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider block">
                Total Meals Saved
              </span>
              <p className="text-2xl sm:text-3xl font-black text-slate-900">
                {metrics.totalMeals.toLocaleString()}
              </p>
              <span className="text-[11px] font-semibold text-emerald-600">Community Nourished</span>
            </div>

            <div className="text-center space-y-1 border-l border-slate-100">
              <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider block">
                Avg. Pickup Time
              </span>
              <p className="text-2xl sm:text-3xl font-black text-emerald-600">
                &lt; 45 Mins
              </p>
              <span className="text-[11px] font-semibold text-slate-500">Rapid Van Dispatch</span>
            </div>

            <div className="text-center space-y-1 border-l border-slate-100">
              <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider block">
                CO2 Landfill Offset
              </span>
              <p className="text-2xl sm:text-3xl font-black text-teal-600">
                {metrics.co2OffsetKg} kg
              </p>
              <span className="text-[11px] font-semibold text-slate-500">Food Waste Prevented</span>
            </div>

            <div className="text-center space-y-1 border-l border-slate-100">
              <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider block">
                Freshness Confidence
              </span>
              <p className="text-2xl sm:text-3xl font-black text-purple-600">
                98.2%
              </p>
              <span className="text-[11px] font-semibold text-slate-500">Smart Safety Check</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
