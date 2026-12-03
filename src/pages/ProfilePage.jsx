import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { MEDIA_ASSETS } from '../data/mediaAssets';
import {
  Phone,
  MapPin,
  ShieldCheck,
  LogOut,
  Building,
  CheckCircle2,
  Award
} from 'lucide-react';

export const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">

        {/* Cover Image Banner */}
        <div className="relative h-44 bg-emerald-900">
          <img
            src={user?.role === 'RECEIVER' ? MEDIA_ASSETS.communityRelief : MEDIA_ASSETS.donorKitchen}
            alt="Partner banner"
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 via-emerald-900/40 to-transparent" />

          <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between text-white">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white text-emerald-800 flex items-center justify-center text-2xl font-black shadow-lg border-2 border-emerald-200">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black">{user?.name}</h1>
                <p className="text-emerald-100 text-xs font-medium">{user?.email}</p>
              </div>
            </div>

            <span className="px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider bg-white text-emerald-800 shadow-xs">
              {user?.role}
            </span>
          </div>
        </div>

        {/* Profile Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Account Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
              <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                <Building className="w-3.5 h-3.5" /> Organization Type
              </span>
              <p className="font-bold text-slate-800 text-sm">{user?.organizationType || 'Partner'}</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
              <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                <Phone className="w-3.5 h-3.5" /> Contact Phone
              </span>
              <p className="font-bold text-slate-800 text-sm">{user?.phone || '+91 98765 43210'}</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1 md:col-span-2">
              <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                <MapPin className="w-3.5 h-3.5" /> Registered Address / Location
              </span>
              <p className="font-bold text-slate-800 text-sm">
                {user?.address || 'Jagatpura, Jaipur, Rajasthan'} ({user?.pincode || '302017'})
              </p>
            </div>
          </div>

          {/* Partner Verification Card */}
          <div className="p-5 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <span>Verified CareKart Member</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </h3>
                <p className="text-slate-600 mt-0.5">
                  Active session authenticated for {user?.role?.toLowerCase()} food redistribution across Jaipur.
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-emerald-200 text-emerald-800 font-bold shrink-0">
              <Award className="w-4 h-4 text-amber-500" />
              <span>Trusted Partner</span>
            </div>
          </div>

          {/* Sign Out Button */}
          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold text-xs transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out of CareKart</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
