import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useFoodData } from '../context/FoodDataContext';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { StatCard } from '../components/dashboard/StatCard';
import { ClaimFoodModal } from '../components/dashboard/ClaimFoodModal';
import { ActiveClaimTracker } from '../components/dashboard/ActiveClaimTracker';
import { JaipurProximityMap } from '../components/dashboard/JaipurProximityMap';
import { MEDIA_ASSETS, getFoodImage } from '../data/mediaAssets';
import { DEFAULT_NGO_BASE, calculateDistanceKm, resolveListingCoords } from '../services/mapService';

import {
  Building2,
  MapPin,
  HeartHandshake,
  Search,
  Sparkles,
  PackageCheck,
  Truck,
  Compass,
  Utensils,
  Leaf,
  Users
} from 'lucide-react';

/**
 * Receiver (NGO) Dashboard
 * Distribution portal for registered NGOs & community shelters across Jaipur.
 */
export const ReceiverDashboard = () => {
  const { user } = useAuth();
  const {
    listings: nearbyListings,
    claims: claimedListings,
    requestClaim,
    updateClaimStatus
  } = useFoodData();

  // Sidebar tabs: 'feed' | 'tracker' | 'map'
  const [activeTab, setActiveTab] = useState('feed');

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [urgencyFilter, setUrgencyFilter] = useState('ALL');
  const [radiusFilter, setRadiusFilter] = useState('ALL');

  const [selectedFoodItem, setSelectedFoodItem] = useState(null);

  const handleConfirmClaim = (newClaim) => {
    requestClaim(newClaim);
    setActiveTab('tracker');
  };

  const handleUpdateClaimStatus = (claimId, newStatus) => {
    updateClaimStatus(claimId, newStatus);
  };

  // Receiver sidebar nav (Broadcast Relief Needs and JWT & Security Audit removed per requirements)
  const receiverNavItems = [
    {
      id: 'feed',
      label: 'Surplus Food Feed',
      icon: Utensils,
      badge: nearbyListings.filter((l) => l.status === 'AVAILABLE').length
    },
    {
      id: 'tracker',
      label: 'Live Pickup Tracker',
      icon: Truck,
      badge: claimedListings.filter((c) => c.status !== 'COMPLETED').length || null
    },
    {
      id: 'map',
      label: 'Jaipur Radius Map',
      icon: Compass,
      badge: 'Live Map'
    }
  ];

  // Enrich each listing with real geodesic distance from receiver hub
  const listingsWithDistance = useMemo(() => {
    const hubLat = typeof user?.lat === 'number' ? user.lat : DEFAULT_NGO_BASE.lat;
    const hubLng = typeof user?.lng === 'number' ? user.lng : DEFAULT_NGO_BASE.lng;

    return nearbyListings.map((item) => {
      const coords = resolveListingCoords(item);
      const km = calculateDistanceKm(hubLat, hubLng, coords.lat, coords.lng);
      return {
        ...item,
        numericDistanceKm: km,
        distance: `${km} km`
      };
    });
  }, [nearbyListings, user]);

  const filteredListings = listingsWithDistance.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.donorName && item.donorName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.address && item.address.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory =
      categoryFilter === 'ALL' ? true : item.category === categoryFilter;

    const matchesUrgency =
      urgencyFilter === 'ALL' ? true : item.urgency === urgencyFilter;

    const matchesRadius =
      radiusFilter === 'ALL' ? true : item.numericDistanceKm <= Number(radiusFilter);

    return matchesSearch && matchesCategory && matchesUrgency && matchesRadius;
  });

  const availableCount = nearbyListings.filter((l) => l.status === 'AVAILABLE').length;
  const inProgressClaims = claimedListings.filter((c) => c.status !== 'COMPLETED').length;

  return (
    <DashboardLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      customNavItems={receiverNavItems}
      portalTitle="NGO Relief & Distribution Portal"
      portalSubtitle="Live Surplus Food Feed, Pickup Tracking & Jaipur Radius Map"
      statusBadgeText="NGO Verified"
    >
      {/* =========================================================================
          TAB 1: SURPLUS FOOD DISCOVERY FEED
          ========================================================================= */}
      {activeTab === 'feed' && (
        <div className="space-y-8">

          {/* Welcome Banner with Community Distribution Image */}
          <div className="bg-gradient-to-r from-amber-700 via-orange-600 to-amber-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-amber-950/10 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 relative overflow-hidden">
            <div className="lg:col-span-8 relative z-10 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-amber-100 text-xs font-bold">
                <Building2 className="w-3.5 h-3.5 text-amber-200" />
                <span>Jaipur NGO Food Redistribution Hub</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                Welcome, {user?.name || 'Asha Food Relief Society'}!
              </h1>
              <p className="text-amber-100 text-xs sm:text-sm max-w-xl leading-relaxed">
                Browse verified surplus food posted by restaurants, messes, and banquet halls across Jaipur. Reserve portions quickly and coordinate volunteer pickups.
              </p>

              <div className="pt-1">
                <button
                  onClick={() => setActiveTab('map')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-amber-900 font-black text-xs shadow-lg hover:bg-amber-50 active:scale-95 transition-all cursor-pointer"
                >
                  <Compass className="w-4 h-4 text-amber-700" />
                  <span>Open Jaipur Radius Map</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 relative z-10">
              <div className="rounded-2xl overflow-hidden border-2 border-white/25 shadow-lg h-40 sm:h-44">
                <img
                  src={MEDIA_ASSETS.communityRelief}
                  alt="Volunteers coordinating fresh community food relief"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Filter, Search & Food Feed Section (Prioritized Above Stats) */}
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <HeartHandshake className="w-5 h-5 text-amber-600" />
                  <span>Surplus Food Discovery Feed</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Select any listing to claim portions, schedule volunteer pickup, and receive your OTP handover pass.
                </p>
              </div>

              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-200/70 text-xs font-bold self-start sm:self-auto overflow-x-auto max-w-full">
                <span className="text-[11px] font-bold text-slate-500 px-2 uppercase">Urgency:</span>
                {['ALL', 'High', 'Moderate', 'Low'].map((urg) => (
                  <button
                    key={urg}
                    onClick={() => setUrgencyFilter(urg)}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                      urgencyFilter === urg
                        ? 'bg-white text-amber-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {urg === 'ALL' ? 'All Urgencies' : `${urg} (< ${urg === 'High' ? '3h' : '6h'})`}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Bar, Category & Distance Radius Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search by food dish, donor restaurant, or neighborhood (e.g. Jagatpura, Biryani, Roti)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-xs sm:text-sm font-medium outline-hidden shadow-xs"
                />
              </div>

              <div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 focus:border-amber-500 text-xs sm:text-sm font-medium outline-hidden shadow-xs"
                >
                  <option value="ALL">All Categories</option>
                  <option value="Cooked Meal">Cooked Hot Meals</option>
                  <option value="Bakery & Bread">Bakery &amp; Breads</option>
                  <option value="Dairy & Sweets">Dairy &amp; Sweets</option>
                </select>
              </div>

              <div>
                <select
                  value={radiusFilter}
                  onChange={(e) => setRadiusFilter(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 focus:border-amber-500 text-xs sm:text-sm font-medium outline-hidden shadow-xs"
                >
                  <option value="ALL">All Distances</option>
                  <option value="2">Within 2 km</option>
                  <option value="5">Within 5 km</option>
                  <option value="10">Within 10 km</option>
                </select>
              </div>
            </div>

            {/* Food Grid with Dish Photos */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredListings.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl border border-slate-200 hover:border-amber-400 transition-all overflow-hidden shadow-xs hover:shadow-md flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-36 w-full bg-slate-100 overflow-hidden">
                      <img
                        src={getFoodImage(item)}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 text-[10px] font-mono font-bold text-white bg-slate-900/75 px-2 py-0.5 rounded">
                        #{item.id}
                      </span>
                      <span className="absolute top-3 right-3 inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/95 text-emerald-800 shadow-xs">
                        <MapPin className="w-3 h-3 text-emerald-600" /> {item.distance}
                      </span>
                      <h3 className="absolute bottom-3 left-4 right-4 text-base font-black text-white line-clamp-1">
                        {item.title}
                      </h3>
                    </div>

                    <div className="p-5 space-y-3">
                      <p className="text-xs text-slate-500 font-medium">
                        Donor: <strong className="text-slate-800">{item.donorName || 'Partner Kitchen'}</strong>
                      </p>

                      <div className="p-3 bg-slate-50 rounded-2xl space-y-2 text-xs border border-slate-100">
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-medium">Quantity Available:</span>
                          <span className="font-bold text-slate-800">{item.quantity}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-medium">Shelf-Life:</span>
                          <span className="font-bold text-emerald-700 flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                            {item.expiryStatus}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-medium">Address:</span>
                          <span className="font-semibold text-slate-700 truncate max-w-[150px]" title={item.address}>
                            {item.address}
                          </span>
                        </div>
                      </div>

                      {item.status === 'AVAILABLE' ? (
                        <button
                          onClick={() => setSelectedFoodItem(item)}
                          className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs shadow-md shadow-amber-600/20 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <PackageCheck className="w-4 h-4" />
                          <span>Request Food Claim</span>
                        </button>
                      ) : (
                        <div className="w-full py-2.5 text-center text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl">
                          Claim Request Active
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Compact 4-Block Summary Strip Moved Below Feed */}
          <div className="pt-4 border-t border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Relief Operations Overview
              </h3>
              <span className="text-[11px] font-medium text-slate-400">Jaipur Network</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <StatCard
                compact
                title="Nearby Surplus Food"
                value={`${availableCount} Items`}
                subtitle="Open for pickup"
                change="+3 today"
                isPositive={true}
                icon={Utensils}
                colorScheme="amber"
                tooltip="Food currently available from Jaipur donors"
              />
              <StatCard
                compact
                title="Active Dispatches"
                value={inProgressClaims}
                subtitle="Drivers en route"
                change="Live OTP"
                isPositive={true}
                icon={Truck}
                colorScheme="teal"
                tooltip="Claims undergoing pickup and verification"
              />
              <StatCard
                compact
                title="Beneficiaries Fed"
                value={(1240 + claimedListings.length * 30).toLocaleString()}
                subtitle="Portions served"
                change="Zero Hunger"
                isPositive={true}
                icon={Users}
                colorScheme="emerald"
                tooltip="Cumulative meal portions distributed to shelters"
              />
              <StatCard
                compact
                title="Food Rescued (kg)"
                value="520 kg"
                subtitle="Waste prevented"
                change="+18% wk"
                isPositive={true}
                icon={Leaf}
                colorScheme="purple"
                tooltip="Total edible food rescued across Jaipur"
              />
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: LIVE PICKUP TRACKER
          ========================================================================= */}
      {activeTab === 'tracker' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Truck className="w-5 h-5 text-amber-600" />
                <span>Live Food Pickup Tracker & Verification Passes</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Track volunteer driver dispatch stages and show 6-digit OTP codes at donor kitchen handover.
              </p>
            </div>

            <button
              onClick={() => setActiveTab('feed')}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl self-start sm:self-auto cursor-pointer"
            >
              + Claim More Food
            </button>
          </div>

          <ActiveClaimTracker
            claims={claimedListings}
            onUpdateStatus={handleUpdateClaimStatus}
          />
        </div>
      )}

      {/* =========================================================================
          TAB 3: JAIPUR PROXIMITY RADIUS MAP
          ========================================================================= */}
      {activeTab === 'map' && (
        <div className="space-y-6">
          <JaipurProximityMap
            listings={nearbyListings}
            onSelectListing={(hub) => {
              const fullItem = nearbyListings.find((l) => l.id === hub.id) || hub;
              setSelectedFoodItem(fullItem);
            }}
            userLocation={user?.address || 'Jagatpura, Jaipur'}
          />
        </div>
      )}

      <ClaimFoodModal
        key={selectedFoodItem?.id || 'claim-modal'}
        isOpen={!!selectedFoodItem}
        onClose={() => setSelectedFoodItem(null)}
        foodItem={selectedFoodItem}
        onConfirmClaim={handleConfirmClaim}
      />
    </DashboardLayout>
  );
};
