import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MEDIA_ASSETS } from '../data/mediaAssets';
import { geocodeAddress, JAIPUR_LOCATIONS } from '../services/mapService';
import {
  HeartHandshake,
  Mail,
  Lock,
  User,
  Phone,
  MapPin,
  Heart,
  Building2,
  ArrowRight,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Navigation
} from 'lucide-react';

export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'DONOR',
    organizationType: 'Restaurant / Mess',
    phone: '',
    address: '',
    city: 'Jaipur',
    pincode: '302017',
    latitude: 26.8295,
    longitude: 75.8648,
    agreeTerms: true
  });

  const [loading, setLoading] = useState(false);
  const [locatingAddr, setLocatingAddr] = useState(false);
  const [pinStatus, setPinStatus] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (!formData.agreeTerms) {
      setError('Please accept terms and conditions to proceed.');
      return;
    }

    setLoading(true);
    try {
      const res = await register(formData);
      if (res.success) {
        if (formData.role === 'DONOR') navigate('/donor/dashboard');
        else if (formData.role === 'RECEIVER') navigate('/receiver/dashboard');
        else navigate('/admin/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8 bg-slate-50/70">
      <div className="max-w-5xl w-full bg-white rounded-3xl shadow-2xl shadow-slate-200/60 border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12">

        {/* Left Customer-Friendly Visual Panel */}
        <div className="lg:col-span-4 relative hidden lg:flex flex-col justify-between p-8 text-white bg-emerald-950">
          <img
            src={MEDIA_ASSETS.donorKitchen}
            alt="Kitchen partner packing surplus meals"
            className="absolute inset-0 w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/65 to-slate-900/50" />

          <div className="relative z-10 flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-md">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <span className="text-xl font-black tracking-tight">CareKart</span>
          </div>

          <div className="relative z-10 space-y-4">
            <h2 className="text-2xl font-black leading-tight">
              Join Jaipur's Zero Food Waste Network
            </h2>
            <p className="text-xs text-emerald-100/90 leading-relaxed">
              Whether you run a restaurant, hostel mess, banquet, or community relief NGO, onboarding takes less than 2 minutes.
            </p>
            <div className="space-y-2 text-xs text-emerald-100">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Smart freshness & shelf-life check</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Live neighborhood radius matching</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>OTP verified pickups</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-8 p-6 sm:p-10">
          {/* Mobile Header Image */}
          <div className="lg:hidden relative h-32 rounded-2xl overflow-hidden mb-5">
            <img
              src={MEDIA_ASSETS.donorKitchen}
              alt="Kitchen partner"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 to-transparent flex items-end p-4">
              <span className="text-white font-black text-base">Join CareKart Network</span>
            </div>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              Create Your CareKart Account
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Join our mission to nourish communities and reduce edible food waste
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Step 1: Select User Role */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                I am registering as:
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'DONOR', organizationType: 'Restaurant / Mess' })}
                  className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                    formData.role === 'DONOR'
                      ? 'border-emerald-600 bg-emerald-50/60 text-emerald-900'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600'
                  }`}
                >
                  <Heart className={`w-5 h-5 mb-1 ${formData.role === 'DONOR' ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span className="font-bold text-sm">Food Donor</span>
                  <span className="text-[11px] text-slate-500 text-center mt-0.5">Restaurant, Mess, Event or Individual</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'RECEIVER', organizationType: 'Registered NGO' })}
                  className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                    formData.role === 'RECEIVER'
                      ? 'border-amber-600 bg-amber-50/60 text-amber-900'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600'
                  }`}
                >
                  <Building2 className={`w-5 h-5 mb-1 ${formData.role === 'RECEIVER' ? 'text-amber-600' : 'text-slate-400'}`} />
                  <span className="font-bold text-sm">Food Receiver</span>
                  <span className="text-[11px] text-slate-500 text-center mt-0.5">NGO, Shelter, or Community Helper</span>
                </button>
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {formData.role === 'DONOR' ? 'Donor / Restaurant Name' : 'NGO / Shelter Name'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={formData.role === 'DONOR' ? 'e.g. Royal Greens Mess / Green Leaf Bistro' : 'e.g. Asha Food Relief NGO'}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
              </div>
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="contact@domain.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    type="tel"
                    required
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Address & City */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Address / Landmark
                  </label>
                  <span className="text-[10px] font-mono text-emerald-700 font-semibold">
                    {Number(formData.latitude).toFixed(4)}, {Number(formData.longitude).toFixed(4)}
                  </span>
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Street, Area, Landmark"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={locatingAddr}
                    onClick={async () => {
                      if (!formData.address.trim()) return;
                      setLocatingAddr(true);
                      const res = await geocodeAddress(formData.address);
                      setFormData((prev) => ({
                        ...prev,
                        latitude: res.lat,
                        longitude: res.lng
                      }));
                      setPinStatus(`Pinned: ${res.label} (${res.source})`);
                      setLocatingAddr(false);
                    }}
                    className="px-3 py-2.5 rounded-2xl bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                    title="Resolve map coordinates via OpenStreetMap"
                  >
                    {locatingAddr ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
                    <span>Pin</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {['Jagatpura, Jaipur', 'Malviya Nagar, Jaipur', 'Mansarovar, Jaipur'].map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => {
                        const loc = JAIPUR_LOCATIONS[area];
                        setFormData((prev) => ({
                          ...prev,
                          address: area,
                          latitude: loc?.lat || prev.latitude,
                          longitude: loc?.lng || prev.longitude
                        }));
                        setPinStatus(`Selected ${area}`);
                      }}
                      className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 font-semibold cursor-pointer"
                    >
                      {area.split(',')[0]}
                    </button>
                  ))}
                  {pinStatus && <span className="text-[10px] text-emerald-700 font-medium self-center ml-1">{pinStatus}</span>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  City
                </label>
                <input
                  type="text"
                  required
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Jaipur"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
              </div>
            </div>

            {/* Password & Confirm Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 pt-1">
              <input
                type="checkbox"
                id="agreeTerms"
                name="agreeTerms"
                checked={formData.agreeTerms}
                onChange={handleChange}
                className="mt-1 w-4 h-4 text-emerald-600 rounded-sm border-slate-300 focus:ring-emerald-500 cursor-pointer"
              />
              <label htmlFor="agreeTerms" className="text-xs text-slate-600 cursor-pointer leading-relaxed">
                I agree to the <span className="font-semibold text-emerald-700">CareKart Community Food Safety Charter</span> and pledge to ensure safe, hygienic food redistribution.
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-sm font-bold rounded-2xl shadow-md shadow-emerald-600/30 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create {formData.role === 'DONOR' ? 'Donor' : 'Receiver'} Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-emerald-600 hover:text-emerald-700">
                Sign in here
              </Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
