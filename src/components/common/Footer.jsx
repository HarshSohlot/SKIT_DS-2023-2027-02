import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, ShieldCheck, Heart, MapPin, Utensils } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

          {/* Col 1: About CareKart */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5 text-white font-bold text-lg">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-white">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <span>Care<span className="text-emerald-400">Kart</span></span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              A real-time food redistribution network connecting surplus food donors
              with verified NGOs and shelters to nourish communities and reduce edible food waste.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-800/80 text-xs font-medium">
              <Heart className="w-3.5 h-3.5" />
              <span>Zero Hunger & Community Relief</span>
            </div>
          </div>

          {/* Col 2: Quick Navigation */}
          <div>
            <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
              <Utensils className="w-4 h-4 text-emerald-400" /> Platform Portals
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/" className="hover:text-emerald-400 transition-colors">
                  Explore Live Surplus Feed
                </Link>
              </li>
              <li>
                <Link to="/register?role=DONOR" className="hover:text-emerald-400 transition-colors">
                  Donor Partner Registration
                </Link>
              </li>
              <li>
                <Link to="/register?role=RECEIVER" className="hover:text-emerald-400 transition-colors">
                  NGO & Relief Shelter Onboarding
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-emerald-400 transition-colors">
                  Partner Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Jaipur Service Zones */}
          <div>
            <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" /> Active Jaipur Hubs
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>Jagatpura & Ramnagaria</li>
              <li>Malviya Nagar & Gaurav Tower</li>
              <li>Mansarovar Sector 4 & 5</li>
              <li>Vaishali Nagar & Sindhi Camp</li>
            </ul>
          </div>

          {/* Col 4: Safety & Reliability */}
          <div>
            <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Food Safety Standards
            </h4>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              <span className="px-2 py-1 bg-slate-800 text-slate-300 rounded border border-slate-700">AI Shelf-Life Check</span>
              <span className="px-2 py-1 bg-slate-800 text-slate-300 rounded border border-slate-700">Verified NGOs</span>
              <span className="px-2 py-1 bg-slate-800 text-slate-300 rounded border border-slate-700">OTP Handover Pass</span>
              <span className="px-2 py-1 bg-slate-800 text-slate-300 rounded border border-slate-700">OpenStreetMap Live</span>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              Built for rapid local pickup and safe meal delivery across Jaipur.
            </p>
          </div>

        </div>

        <div className="border-t border-slate-800/80 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>&copy; 2026 CareKart. All rights reserved.</p>
          <p className="flex items-center gap-1 mt-2 sm:mt-0">
            Engineered with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" /> for Community Relief
          </p>
        </div>
      </div>
    </footer>
  );
};
