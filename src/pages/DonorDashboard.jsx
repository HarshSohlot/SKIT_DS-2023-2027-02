import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useFoodData } from '../context/FoodDataContext';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { StatCard } from '../components/dashboard/StatCard';
import { FoodListingCard } from '../components/dashboard/FoodListingCard';
import { PostFoodModal } from '../components/dashboard/PostFoodModal';
import { ClaimNotificationPanel } from '../components/dashboard/ClaimNotificationPanel';
import { PickupQrModal } from '../components/dashboard/PickupQrModal';
import { MEDIA_ASSETS } from '../data/mediaAssets';

import {
  PlusCircle,
  Package,
  Clock,
  Sparkles,
  Users,
  Utensils,
  Leaf,
  Search
} from 'lucide-react';

export const DonorDashboard = () => {
  const { user } = useAuth();
  const {
    listings,
    claims,
    addDonation,
    approveClaim,
    rejectClaim,
    updateListingStatus,
    metrics
  } = useFoodData();

  // Sidebar tabs: 'overview' | 'requests'
  const [activeTab, setActiveTab] = useState('overview');

  const [listingFilter, setListingFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [showPostModal, setShowPostModal] = useState(false);
  const [selectedQrItem, setSelectedQrItem] = useState(null);

  const handleAddDonation = (newDonation) => {
    addDonation(newDonation);
  };

  const handleApproveClaim = (claimId) => {
    approveClaim(claimId);
  };

  const handleRejectClaim = (claimId) => {
    rejectClaim(claimId);
  };

  const handleStatusChange = (listingId, newStatus) => {
    updateListingStatus(listingId, newStatus);
  };

  const filteredListings = listings.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.pickupLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.foodType.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      listingFilter === 'ALL' ? true : item.status === listingFilter;

    return matchesSearch && matchesStatus;
  });

  const activeCount = listings.filter((l) => l.status === 'AVAILABLE').length;
  const claimedCount = listings.filter((l) => l.status === 'CLAIMED').length;
  const completedCount = listings.filter((l) => l.status === 'COMPLETED').length;
  const totalMeals = completedCount * 25 + 860;

  return (
    <DashboardLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      unreadClaimsCount={claims.length}
      portalTitle="Donor Food Redistribution Center"
      portalSubtitle="Surplus Food Logging, Freshness Tracking & NGO Handovers"
      statusBadgeText="Donor Active"
    >
      {/* =========================================================================
          TAB 1: OVERVIEW & LISTINGS
          ========================================================================= */}
      {activeTab === 'overview' && (
        <div className="space-y-8">

          {/* Welcome Banner with Customer Kitchen Image */}
          <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-emerald-950/10 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 relative overflow-hidden">
            <div className="lg:col-span-8 relative z-10 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-emerald-100 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
                <span>Donor Food Redistribution Hub</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                Welcome back, {user?.name || 'Jaipur Food Donor'}!
              </h1>
              <p className="text-emerald-100 text-xs sm:text-sm max-w-xl leading-relaxed">
                Share wholesome surplus meals with verified local NGOs across Jaipur. Log items quickly with our database autocomplete and smart freshness tracker.
              </p>

              <div className="pt-1">
                <button
                  onClick={() => setShowPostModal(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-emerald-900 font-black text-sm shadow-lg hover:bg-emerald-50 active:scale-95 transition-all cursor-pointer"
                >
                  <PlusCircle className="w-5 h-5 text-emerald-600" />
                  <span>Post Food Donation</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 relative z-10">
              <div className="rounded-2xl overflow-hidden border-2 border-white/25 shadow-lg h-40 sm:h-44">
                <img
                  src={MEDIA_ASSETS.donorKitchen}
                  alt="Partner chef sealing fresh surplus meal boxes"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Main Content Area: Search, Filters, and Listing Cards (Prioritized at Top) */}
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Package className="w-5 h-5 text-emerald-600" />
                  <span>My Food Donation Listings</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Manage active items, track freshness predictions, and generate handover passes.
                </p>
              </div>

              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-200/70 text-xs font-bold self-start sm:self-auto overflow-x-auto max-w-full">
                {['ALL', 'AVAILABLE', 'CLAIMED', 'COMPLETED'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setListingFilter(tab)}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                      listingFilter === tab
                        ? 'bg-white text-emerald-800 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab === 'ALL' ? 'All Listings' : tab.charAt(0) + tab.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Search listings by food title, category, or location (e.g. Malviya Nagar, Biryani)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-xs sm:text-sm font-medium outline-hidden shadow-xs"
              />
            </div>

            {/* Listings Grid */}
            {filteredListings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredListings.map((item) => (
                  <FoodListingCard
                    key={item.id}
                    item={item}
                    onShowQr={setSelectedQrItem}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                  <Package className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-800 text-base">No Listings Found</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  No food donations matched your filter or search query. Click "Post Food Donation" to create a new surplus listing.
                </p>
                <button
                  onClick={() => setShowPostModal(true)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 cursor-pointer transition-all inline-flex items-center gap-1.5"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Create Listing</span>
                </button>
              </div>
            )}
          </div>

          {/* Compact 4-Block Summary Strip Moved Below Listings */}
          <div className="pt-4 border-t border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Donation Summary Metrics
              </h3>
              <span className="text-[11px] font-medium text-slate-400">Live updates</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <StatCard
                compact
                title="Available Listings"
                value={activeCount}
                subtitle="Open for pickup"
                change="+2 today"
                isPositive={true}
                icon={Utensils}
                colorScheme="emerald"
                tooltip="Food currently listed and valid for claims"
              />
              <StatCard
                compact
                title="Pending Claims"
                value={claimedCount}
                subtitle="Awaiting handover"
                change={`${claims.length} active`}
                isPositive={true}
                icon={Clock}
                colorScheme="amber"
                tooltip="Listings claimed by an NGO awaiting handover"
              />
              <StatCard
                compact
                title="Meals Redistributed"
                value={totalMeals.toLocaleString()}
                subtitle="Portions delivered"
                change="+14% mo"
                isPositive={true}
                icon={Users}
                colorScheme="teal"
                tooltip="Total verified meal portions delivered via CareKart"
              />
              <StatCard
                compact
                title="CO2 Emissions Offset"
                value={`${metrics.co2OffsetKg} kg`}
                subtitle="Waste prevented"
                change="Zero Waste"
                isPositive={true}
                icon={Leaf}
                colorScheme="purple"
                tooltip="Estimated emissions avoided by rescuing edible food"
              />
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: LIVE CLAIM REQUESTS
          ========================================================================= */}
      {activeTab === 'requests' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-600" />
              <span>Incoming NGO Claim Requests ({claims.length})</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified non-profit organizations requesting to pick up your surplus food items.
            </p>
          </div>

          <ClaimNotificationPanel
            claims={claims}
            onApprove={handleApproveClaim}
            onReject={handleRejectClaim}
          />
        </div>
      )}

      {/* Modals */}
      <PostFoodModal
        isOpen={showPostModal}
        onClose={() => setShowPostModal(false)}
        onAddDonation={handleAddDonation}
        userAddress={user?.address}
      />

      <PickupQrModal
        isOpen={!!selectedQrItem}
        onClose={() => setSelectedQrItem(null)}
        item={selectedQrItem}
        onConfirmHandover={(id) => handleStatusChange(id, 'COMPLETED')}
      />
    </DashboardLayout>
  );
};
