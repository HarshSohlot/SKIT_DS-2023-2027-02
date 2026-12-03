import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MEDIA_ASSETS } from '../../data/mediaAssets';
import {
  Utensils,
  Building2,
  Truck,
  Sparkles,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

/**
 * Interactive Role Experience Explorer
 * Allows visitors to preview personalized workflows with rich real-world photography.
 */
export const RoleExplorer = () => {
  const [selectedRole, setSelectedRole] = useState('DONOR');

  const roles = [
    {
      id: 'DONOR',
      title: 'Food Donors',
      subtitle: 'Restaurants, College Messes & Banquets',
      icon: Utensils,
      image: MEDIA_ASSETS.donorKitchen,
      bannerBg: 'from-emerald-800 to-teal-900',
      badge: 'Zero Food Waste',
      headline: 'Turn Surplus into Community Relief in 60 Seconds',
      description:
        'Avoid discarding wholesome cooked meals. Log portions easily with database autocomplete, verify safe consumption windows, and coordinate smooth NGO pick-ups without disrupting kitchen operations.',
      steps: [
        { title: 'Log Food Portions', desc: 'Pick dish from food database, enter portions, and set storage condition.' },
        { title: 'Smart Freshness Check', desc: 'Predicts safe consumption window so every meal stays wholesome.' },
        { title: '1-Click Handover', desc: 'Approve pickup requests and verify driver handover via secure OTP pass.' }
      ],
      ctaText: 'Register as Food Donor',
      ctaLink: '/register?role=DONOR'
    },
    {
      id: 'RECEIVER',
      title: 'NGOs & Relief Shelters',
      subtitle: 'Orphanages, Ashrams & Community Relief',
      icon: Building2,
      image: MEDIA_ASSETS.communityRelief,
      bannerBg: 'from-amber-800 to-orange-900',
      badge: 'Verified Beneficiaries',
      headline: 'Discover & Claim Fresh Surplus Meals Across Jaipur',
      description:
        'Receive real-time alerts when fresh food is posted within your neighborhood radius. Reserve portions using our interactive Jaipur map and coordinate pickups before meals lose freshness.',
      steps: [
        { title: 'Live Proximity Feed', desc: 'Filter listings by distance (1 km to 10 km) and urgency level.' },
        { title: 'Interactive OpenStreetMap', desc: 'Pinpoint nearby donations in Jagatpura, Malviya Nagar & Mansarovar.' },
        { title: 'Safe Van Dispatch', desc: 'Assign volunteers with thermal containers and pickup OTP passes.' }
      ],
      ctaText: 'Register as NGO Partner',
      ctaLink: '/register?role=RECEIVER'
    },
    {
      id: 'VOLUNTEER',
      title: 'Volunteers & Logistics',
      subtitle: 'Community Couriers & Pickup Drivers',
      icon: Truck,
      image: MEDIA_ASSETS.volunteerLogistics,
      bannerBg: 'from-blue-800 to-indigo-900',
      badge: 'Rapid Logistics',
      headline: 'Direct Handshake Delivery with Verified OTP',
      description:
        'Help community shelters collect insulated meal crates from nearby donor kitchens. Every transfer is verified with a digital QR or 6-digit OTP code, ensuring transparency and food safety.',
      steps: [
        { title: 'Clear Pickup Routes', desc: 'View exact donor pickup addresses across Jaipur hubs.' },
        { title: 'Digital Handshake', desc: 'Present your OTP pass at the donor kitchen for quick release.' },
        { title: 'Community Impact', desc: 'Track portions delivered safely to shelter homes every day.' }
      ],
      ctaText: 'Join Distribution Network',
      ctaLink: '/register'
    }
  ];

  const current = roles.find((r) => r.id === selectedRole) || roles[0];
  const Icon = current.icon;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Built for Every Partner</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          How CareKart Works for Every Role
        </h2>
        <p className="text-sm sm:text-base text-slate-600">
          Select a partner profile below to preview how our platform streamlines food sharing from kitchen to community.
        </p>
      </div>

      {/* Role Tabs Selector */}
      <div className="flex items-center justify-center gap-2 sm:gap-4 max-w-2xl mx-auto mb-10 overflow-x-auto p-1.5 bg-slate-200/70 rounded-2xl">
        {roles.map((r) => {
          const TabIcon = r.icon;
          const isActive = selectedRole === r.id;
          return (
            <button
              key={r.id}
              onClick={() => setSelectedRole(r.id)}
              className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-white text-slate-900 shadow-md shadow-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TabIcon className={`w-4 h-4 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
              <span>{r.title}</span>
            </button>
          );
        })}
      </div>

      {/* Interactive Experience Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-all">

        {/* Left Column */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>{current.badge}</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
              {current.headline}
            </h3>

            <p className="text-sm text-slate-600 leading-relaxed">
              {current.description}
            </p>
          </div>

          <div className="space-y-4 pt-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Step-by-Step Redistribution Workflow:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {current.steps.map((st, i) => (
                <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
                  <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-black flex items-center justify-center">
                    0{i + 1}
                  </div>
                  <h4 className="font-bold text-xs text-slate-900">{st.title}</h4>
                  <p className="text-[11px] text-slate-500 leading-normal">{st.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <Link
              to={current.ctaLink}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition-all shadow-md"
            >
              <span>{current.ctaText}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <span className="text-xs text-slate-400 font-medium hidden sm:inline">
              Quick Partner Onboarding
            </span>
          </div>
        </div>

        {/* Right Column: Visual Persona Banner with Photo */}
        <div className={`lg:col-span-5 bg-gradient-to-br ${current.bannerBg} p-8 sm:p-10 text-white flex flex-col justify-between relative overflow-hidden`}>
          <img
            src={current.image}
            alt={current.title}
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-900/30" />

          <div className="space-y-4 relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/25">
              <Icon className="w-7 h-7 text-white" />
            </div>

            <div>
              <span className="text-xs font-bold text-emerald-200 uppercase tracking-wider">
                Partner Profile
              </span>
              <h4 className="text-2xl font-black mt-0.5">{current.title}</h4>
              <p className="text-xs text-slate-200 mt-1">{current.subtitle}</p>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 space-y-2 text-xs">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                <span>Zero Hunger Direct Community Impact</span>
              </div>
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                <span>Live OpenStreetMap Proximity Matching</span>
              </div>
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                <span>Verified 6-Digit OTP Pickup Handover</span>
              </div>
            </div>
          </div>

          <div className="pt-6 relative z-10 text-[11px] text-slate-300 border-t border-white/15 flex items-center justify-between">
            <span>CareKart Food Network</span>
            <span>Jaipur Municipal Hubs</span>
          </div>
        </div>

      </div>
    </section>
  );
};
