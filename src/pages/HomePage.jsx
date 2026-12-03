import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { HomeHero } from '../components/home/HomeHero';
import { RoleExplorer } from '../components/home/RoleExplorer';
import { LiveSurplusPreview } from '../components/home/LiveSurplusPreview';
import { MEDIA_ASSETS } from '../data/mediaAssets';

import {
  HeartHandshake,
  ArrowRight,
  MapPin,
  ShieldCheck,
  Quote,
  ChevronDown,
  Utensils,
  Users
} from 'lucide-react';

/**
 * CareKart Main Homepage (100% Complete Home Page Design)
 * Features Hero, Live Surplus Feed, Role Explorer, Operational Pipeline,
 * Customer Impact Stories, Interactive FAQ, and Final Partner CTA.
 */
export const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const scrollToSurplus = () => {
    const el = document.getElementById('surplus-feed');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const testimonials = [
    {
      quote:
        'Instead of throwing away excess cooked dal and rotis after evening mess hours, we list them in 45 seconds and local volunteers collect them promptly.',
      name: 'Rajesh Sharma',
      role: 'Mess Manager, Royal Greens Mess (Jagatpura)',
      image: MEDIA_ASSETS.donorKitchen
    },
    {
      quote:
        'The proximity map helps our relief van locate fresh meals within 3 kilometers of our shelter, saving fuel and serving hot dinner to 80+ residents.',
      name: 'Meera Joshi',
      role: 'Coordinator, Asha Food Relief NGO',
      image: MEDIA_ASSETS.communityRelief
    },
    {
      quote:
        'Knowing the predicted shelf-life window gives both kitchens and charity coordinators confidence that every meal shared is safe and nutritious.',
      name: 'Vikram Singh',
      role: 'Operations Lead, Green Leaf Bistro (Malviya Nagar)',
      image: MEDIA_ASSETS.heroFoodSharing
    }
  ];

  const faqs = [
    {
      q: 'Who can donate surplus food on CareKart?',
      a: 'Restaurants, hostel messes, wedding caterers, bakeries, corporate cafeterias, and verified individuals across Jaipur can list wholesome surplus food.'
    },
    {
      q: 'How does CareKart ensure food safety before pickup?',
      a: 'Donors specify storage temperature and cooking time while our smart freshness assessment checks safe consumption hours. NGOs also verify every handover using an OTP pass.'
    },
    {
      q: 'How quickly do NGOs pick up listed food?',
      a: 'Most listings within 5 km of our Jagatpura, Malviya Nagar, Mansarovar, and Vaishali Nagar hubs are claimed and collected in under 45 minutes.'
    },
    {
      q: 'Is there any cost for NGOs or donors to use CareKart?',
      a: 'No. CareKart is built purely for community relief and zero food waste across Jaipur.'
    }
  ];

  return (
    <div className="space-y-14 sm:space-y-20 pb-20">

      {/* 1. Hero Section with Photography & Live Stats */}
      <HomeHero
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onExploreSurplus={scrollToSurplus}
      />

      {/* 2. Live Surplus Food Discovery Feed */}
      <LiveSurplusPreview searchQuery={searchQuery} />

      {/* 3. Interactive Role Explorer */}
      <RoleExplorer />

      {/* 4. Operational Pipeline (From Kitchen to Community) */}
      <section id="workflow" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
            <HeartHandshake className="w-3.5 h-3.5 text-emerald-600" />
            <span>Seamless 4-Step Food Sharing</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            How CareKart Operates Across Jaipur
          </h2>
          <p className="text-sm text-slate-600">
            A verified 4-stage pipeline moving wholesome surplus meals from kitchens to community dinner tables.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs hover:border-emerald-300 transition-all space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 font-black text-sm flex items-center justify-center">
              01
            </div>
            <h3 className="font-bold text-slate-900 text-base">Donor Posts Surplus</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Kitchen managers log dishes via our food database autocomplete, specify portions, and confirm pickup location in under 60 seconds.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs hover:border-teal-300 transition-all space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-100 text-teal-800 font-black text-sm flex items-center justify-center">
              02
            </div>
            <h3 className="font-bold text-slate-900 text-base">Smart Freshness Scoring</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Our freshness engine evaluates storage condition and cooking elapsed time to display a reliable safe consumption window.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs hover:border-amber-300 transition-all space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 font-black text-sm flex items-center justify-center">
              03
            </div>
            <h3 className="font-bold text-slate-900 text-base">NGO Claims &amp; Dispatches</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Nearby verified relief societies reserve food using the live Jaipur proximity map and dispatch volunteers with thermal boxes.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs hover:border-purple-300 transition-all space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-800 font-black text-sm flex items-center justify-center">
              04
            </div>
            <h3 className="font-bold text-slate-900 text-base">Verified OTP Handover</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Drivers present a 6-digit handover pass to kitchen staff, confirming safe transfer and updating community meal totals.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Community Impact Stories & Customer Testimonials */}
      <section id="stories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
            <Users className="w-3.5 h-3.5 text-emerald-600" />
            <span>Voices From Our Community</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Trusted by Kitchens &amp; Shelters Across Jaipur
          </h2>
          <p className="text-sm text-slate-600">
            See how local food partners and charity volunteers work together every evening.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <div
              key={idx}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="h-44 overflow-hidden bg-slate-100 relative">
                  <img
                    src={t.image}
                    alt={t.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                  <div className="absolute bottom-3 left-4 w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md">
                    <Quote className="w-4 h-4" />
                  </div>
                </div>
                <p className="p-6 text-sm text-slate-600 leading-relaxed italic">
                  "{t.quote}"
                </p>
              </div>
              <div className="px-6 pb-6 pt-3 border-t border-slate-100">
                <p className="font-bold text-slate-900 text-sm">{t.name}</p>
                <p className="text-xs text-emerald-700 font-medium">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Interactive FAQ & Safety Standards */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Common Questions</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <span className="font-bold text-sm text-slate-900">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-emerald-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Final Customer Call-to-Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white shadow-2xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-emerald-200 text-xs font-bold">
              <Utensils className="w-3.5 h-3.5" />
              <span>Ready to Make Every Meal Count?</span>
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              Start Sharing Surplus Food Across Jaipur Today
            </h2>
            <p className="text-sm text-emerald-100 leading-relaxed max-w-xl">
              Join dozens of restaurants, hostels, and verified NGOs working together to prevent edible food waste and nourish communities.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/register?role=DONOR"
                className="px-6 py-3.5 rounded-2xl bg-white text-emerald-900 font-black text-sm shadow-lg hover:bg-emerald-50 transition-all inline-flex items-center gap-2"
              >
                <span>Donate Surplus Food</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register?role=RECEIVER"
                className="px-6 py-3.5 rounded-2xl bg-emerald-700/80 hover:bg-emerald-700 text-white border border-emerald-500/40 font-bold text-sm transition-all inline-flex items-center gap-2"
              >
                <MapPin className="w-4 h-4" />
                <span>Register as NGO Partner</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border-2 border-white/20 shadow-xl h-56">
              <img
                src={MEDIA_ASSETS.communityRelief}
                alt="Volunteers handing meal boxes to community families"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
