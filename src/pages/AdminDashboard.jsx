import React, { useState } from 'react';
import { useFoodData } from '../context/FoodDataContext';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { StatCard } from '../components/dashboard/StatCard';
import { MEDIA_ASSETS } from '../data/mediaAssets';
import { foodService } from '../services/foodService';

import {
  ShieldCheck,
  Building2,
  Heart,
  Utensils,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Activity,
  Search,
  Download,
  FileSpreadsheet,
  Sparkles,
  MapPin,
  Clock,
  Check
} from 'lucide-react';

/**
 * System Admin Control & Analytics Portal
 */
export const AdminDashboard = () => {
  const { metrics, backendHealth, apiLogs, syncFromBackend } = useFoodData();
  const [checkingServices, setCheckingServices] = useState(false);

  const [activeTab, setActiveTab] = useState('analytics');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [managedUsers, setManagedUsers] = useState([
    {
      id: 'USR-201',
      name: 'Royal Greens Mess',
      email: 'mess@royalgreens.in',
      role: 'DONOR',
      location: 'Jagatpura, Jaipur',
      date: 'Oct 28, 2026',
      status: 'VERIFIED',
      mealsProvided: 420
    },
    {
      id: 'USR-202',
      name: 'Asha Food Relief Society',
      email: 'ngo@asharelief.org',
      role: 'RECEIVER',
      location: 'Sindhi Camp, Jaipur',
      date: 'Oct 27, 2026',
      status: 'VERIFIED',
      mealsReceived: 680
    },
    {
      id: 'USR-203',
      name: 'Spice Garden Catering & Banquets',
      email: 'contact@spicegarden.in',
      role: 'DONOR',
      location: 'Vaishali Nagar, Jaipur',
      date: 'Oct 29, 2026',
      status: 'PENDING_REVIEW',
      licenseId: 'FSSAI-RAJ-2026-9811'
    },
    {
      id: 'USR-204',
      name: 'Smile Children Relief Trust',
      email: 'smile@childrentrust.org',
      role: 'RECEIVER',
      location: 'Sector 4, Mansarovar, Jaipur',
      date: 'Oct 26, 2026',
      status: 'VERIFIED',
      mealsReceived: 310
    },
    {
      id: 'USR-205',
      name: 'Jaipur Heritage Sweet Hub',
      email: 'jaipurheritage@sweets.com',
      role: 'DONOR',
      location: 'MI Road, Jaipur',
      date: 'Oct 29, 2026',
      status: 'PENDING_REVIEW',
      licenseId: 'FSSAI-RAJ-2026-4412'
    },
    {
      id: 'USR-206',
      name: 'Urban Food Bank (Flagged)',
      email: 'urbanfood@anonymous.net',
      role: 'RECEIVER',
      location: 'Old City, Jaipur',
      date: 'Oct 24, 2026',
      status: 'FLAGGED',
      reason: 'Incomplete NGO registration documentation'
    }
  ]);

  const [auditLogs, setAuditLogs] = useState([
    { id: 'LOG-891', time: 'Just now', type: 'AUTH', text: 'Bearer token verified for donor@carekart.org', status: 'SUCCESS' },
    { id: 'LOG-890', time: '4 mins ago', type: 'SHELF_LIFE', text: 'Shelf-life estimation completed: predicted 5.5 hrs safe window', status: 'SUCCESS' },
    { id: 'LOG-889', time: '12 mins ago', type: 'CLAIM', text: 'Asha Food Relief claimed 30 portions from Royal Greens Mess', status: 'SUCCESS' },
    { id: 'LOG-888', time: '28 mins ago', type: 'HANDOVER', text: 'OTP Handover pass #492815 verified at Jagatpura pickup kitchen', status: 'SUCCESS' },
    { id: 'LOG-887', time: '1 hr ago', type: 'HEALTH', text: 'Database cluster healthy (3ms latency, 0 dropped requests)', status: 'SUCCESS' }
  ]);

  const handleVerifyUser = (userId) => {
    setManagedUsers(managedUsers.map((u) =>
      u.id === userId ? { ...u, status: 'VERIFIED' } : u
    ));
    foodService.verifyPartnerStatus(userId, 'VERIFIED');
    setAuditLogs((prev) => [
      {
        id: `LOG-${900 + prev.length}`,
        time: 'Just now',
        type: 'ADMIN',
        text: `Administrator verified registration for entity #${userId}`,
        status: 'SUCCESS'
      },
      ...prev
    ]);
  };

  const handleFlagUser = (userId) => {
    setManagedUsers(managedUsers.map((u) =>
      u.id === userId ? { ...u, status: 'FLAGGED' } : u
    ));
    foodService.verifyPartnerStatus(userId, 'FLAGGED');
  };

  const handleExportCsv = () => {
    const headers = 'Entity_ID,Name,Email,Role,Location,Status,Registration_Date\n';
    const rows = managedUsers.map((u) =>
      `"${u.id}","${u.name}","${u.email}","${u.role}","${u.location}","${u.status}","${u.date}"`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `CareKart_Platform_Report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const adminNavItems = [
    {
      id: 'analytics',
      label: 'Platform Analytics',
      icon: TrendingUp,
      badge: 'Live'
    },
    {
      id: 'users',
      label: 'User & NGO Audits',
      icon: ShieldCheck,
      badge: managedUsers.filter((u) => u.status === 'PENDING_REVIEW').length || null
    },
    {
      id: 'audits',
      label: 'Live System Logs',
      icon: Activity,
      badge: '99.8%'
    },
    {
      id: 'reports',
      label: 'Reports & Export Hub',
      icon: FileSpreadsheet,
      badge: 'CSV'
    }
  ];

  const filteredUsers = managedUsers.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.location.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' ? true : u.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      customNavItems={adminNavItems}
      portalTitle="CareKart Platform Administration & Governance"
      portalSubtitle="Analytics Overview, Partner Verification & Operations"
      statusBadgeText="System Healthy"
    >
      {/* =========================================================================
          TAB 1: PLATFORM ANALYTICS
          ========================================================================= */}
      {activeTab === 'analytics' && (
        <div className="space-y-8">

          {/* Welcome Banner with Community Impact Image */}
          <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-purple-950/20 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 relative overflow-hidden">
            <div className="lg:col-span-8 relative z-10 space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-purple-200 text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5 text-purple-300" />
                <span>CareKart Administrative Control Center</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                System Overview & Impact Analytics
              </h1>
              <p className="text-purple-200 text-xs sm:text-sm max-w-xl leading-relaxed">
                Centralized monitoring for donor participation, NGO relief distribution, food freshness accuracy, and zero-waste impact across Jaipur.
              </p>

              <div className="pt-1 inline-flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2.5 rounded-2xl">
                <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
                <div className="text-left text-xs">
                  <span className="text-slate-300 mr-2">System Availability:</span>
                  <span className="font-black text-white">99.8% Uptime</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 relative z-10">
              <div className="rounded-2xl overflow-hidden border-2 border-white/20 shadow-lg h-40 sm:h-44">
                <img
                  src={MEDIA_ASSETS.adminOverviewBanner}
                  alt="Community nourishment impact across Jaipur"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Metric KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Registered Donors"
              value="142"
              subtitle="Caterers, messes & bistros"
              change="+8% this month"
              isPositive={true}
              icon={Heart}
              colorScheme="emerald"
              tooltip="Food donors registered on CareKart"
            />
            <StatCard
              title="Verified NGO Receivers"
              value="86"
              subtitle="Community relief shelters"
              change="+12% this month"
              isPositive={true}
              icon={Building2}
              colorScheme="amber"
              tooltip="Non-profit partners verified by administration"
            />
            <StatCard
              title="Meals Redistributed"
              value={metrics.totalMeals.toLocaleString()}
              subtitle="Portions fed across Jaipur"
              change="Zero Hunger"
              isPositive={true}
              icon={Utensils}
              colorScheme="blue"
              tooltip="Cumulative verified portions saved from waste"
            />
            <StatCard
              title="Shelf-Life Accuracy"
              value="98.2%"
              subtitle="Mean error ~36 mins"
              change="Smart Engine"
              isPositive={true}
              icon={Sparkles}
              colorScheme="purple"
              tooltip="Predictive freshness model accuracy"
            />
          </div>

          {/* Graphical Analytics Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    Jaipur Food Redistribution by Zone
                  </h3>
                  <p className="text-xs text-slate-500">
                    Proportion of surplus meals redistributed across major Jaipur hubs
                  </p>
                </div>
                <span className="text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
                  Total: {metrics.totalMeals.toLocaleString()} Meals
                </span>
              </div>

              <div className="space-y-4 pt-2">
                {[
                  { zone: 'Jagatpura Cluster (Hostels & Student Messes)', pct: 38, count: '5,860 Meals', color: 'bg-emerald-500' },
                  { zone: 'Malviya Nagar Cluster (Restaurants & Bakeries)', pct: 32, count: '4,930 Meals', color: 'bg-amber-500' },
                  { zone: 'Mansarovar Cluster (Community Relief Kitchens)', pct: 18, count: '2,780 Meals', color: 'bg-blue-500' },
                  { zone: 'Vaishali Nagar Cluster (Banquets & Caterers)', pct: 12, count: '1,850 Meals', color: 'bg-purple-500' },
                ].map((item, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-700">{item.zone}</span>
                      <span className="text-slate-900 font-mono">{item.count} ({item.pct}%)</span>
                    </div>
                    <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${item.color} rounded-full transition-all duration-500`}
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-purple-600" />
                  <span>Coverage: 4 Primary Jaipur Zones</span>
                </span>
                <span className="font-bold text-slate-700">Mean Dispatch Distance: 2.4 km</span>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <h3 className="text-sm font-black text-slate-900">Freshness Engine Health</h3>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Automated shelf-life assessment service verifying every cooked meal prior to listing.
                </p>

                <div className="mt-4 p-4 rounded-2xl bg-purple-50/60 border border-purple-100 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Prediction Model:</span>
                    <span className="font-mono font-bold text-purple-900">RandomForest</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">R² Accuracy Score:</span>
                    <span className="font-mono font-bold text-emerald-700">0.9827</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Mean Abs Error:</span>
                    <span className="font-mono font-bold text-purple-900">0.614 Hours</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Map Service:</span>
                    <span className="font-mono font-bold text-slate-800">OpenStreetMap Live</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-xs flex items-center justify-between text-slate-500">
                <span>Response Latency:</span>
                <span className="font-bold text-emerald-600">~42ms (Optimal)</span>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: USER & NGO VERIFICATION AUDIT
          ========================================================================= */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-purple-600" />
                <span>User & NGO Authenticity Audit</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Review pending partner onboarding, verify FSSAI / NGO licenses, and manage verified access.
              </p>
            </div>

            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-200/70 text-xs font-bold self-start sm:self-auto">
              {['ALL', 'PENDING_REVIEW', 'VERIFIED', 'FLAGGED'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-white text-purple-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st === 'ALL' ? 'All Records' : st.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search by entity name, email, or neighborhood..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs sm:text-sm font-medium outline-hidden shadow-xs focus:border-purple-500"
            />
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[11px] border-b border-slate-100">
                  <tr>
                    <th className="py-3.5 px-6">Entity / Organization</th>
                    <th className="py-3.5 px-6">Role</th>
                    <th className="py-3.5 px-6">Jaipur Location</th>
                    <th className="py-3.5 px-6">Onboard Date</th>
                    <th className="py-3.5 px-6">Verification Status</th>
                    <th className="py-3.5 px-6 text-right">Administrative Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-6">
                        <span className="font-bold text-slate-900 block">{u.name}</span>
                        <span className="text-[11px] text-slate-400 font-mono">{u.email}</span>
                      </td>

                      <td className="py-4 px-6">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                            u.role === 'DONOR'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>

                      <td className="py-4 px-6 text-slate-700">{u.location}</td>
                      <td className="py-4 px-6 text-slate-500">{u.date}</td>

                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            u.status === 'VERIFIED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : u.status === 'PENDING_REVIEW'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {u.status === 'VERIFIED' && <CheckCircle2 className="w-3.5 h-3.5" />}
                          {u.status === 'PENDING_REVIEW' && <Clock className="w-3.5 h-3.5" />}
                          {u.status === 'FLAGGED' && <AlertTriangle className="w-3.5 h-3.5" />}
                          {u.status.replace('_', ' ')}
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right">
                        {u.status === 'PENDING_REVIEW' ? (
                          <button
                            onClick={() => handleVerifyUser(u.id)}
                            className="px-3.5 py-1.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs shadow-xs cursor-pointer transition-all inline-flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Verify Access</span>
                          </button>
                        ) : u.status === 'VERIFIED' ? (
                          <button
                            onClick={() => handleFlagUser(u.id)}
                            className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-600 font-bold text-[11px] cursor-pointer transition-colors"
                          >
                            Flag for Audit
                          </button>
                        ) : (
                          <button
                            onClick={() => handleVerifyUser(u.id)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer transition-colors"
                          >
                            Re-verify
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: LIVE SYSTEM LOGS
          ========================================================================= */}
      {activeTab === 'audits' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Activity className="w-5 h-5 text-indigo-600" />
                <span>Live Security & API Event Stream</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Real-time verification, session activity, and pickup authorization logs.
              </p>
            </div>

            <button
              type="button"
              onClick={async () => {
                setCheckingServices(true);
                await syncFromBackend();
                setCheckingServices(false);
              }}
              className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-1.5 rounded-full border border-emerald-200 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{checkingServices ? 'Checking Services...' : 'Refresh Service Health'}</span>
            </button>
          </div>

          {/* Live Core & External API Health Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase">Spring Boot Core API</p>
                <p className="text-xs font-bold text-slate-800 mt-0.5">/public &amp; /donor REST</p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${backendHealth?.online ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                {backendHealth?.online ? 'Connected' : 'Local Fallback'}
              </span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase">AI Shelf-Life API</p>
                <p className="text-xs font-bold text-slate-800 mt-0.5">/api/predict-expiry</p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${backendHealth?.aiOnline ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                {backendHealth?.aiOnline ? 'Connected' : 'Calibrated Cache'}
              </span>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase">Free Map &amp; Route API</p>
                <p className="text-xs font-bold text-slate-800 mt-0.5">OSM + Nominatim + OSRM</p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700">
                Active
              </span>
            </div>
          </div>

          <div className="bg-slate-950 rounded-3xl p-6 border border-slate-800 shadow-xl space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-slate-400">
              <span>Event Timestamp & ID</span>
              <span>Subsystem</span>
              <span className="hidden sm:inline">Status</span>
            </div>

            <div className="space-y-3">
              {[...(apiLogs || []), ...auditLogs].map((log) => (
                <div
                  key={log.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-purple-500/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-purple-400 font-bold shrink-0">{log.id}</span>
                    <span className="text-slate-500 text-[11px] shrink-0">[{log.time}]</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 shrink-0">
                      {log.type}
                    </span>
                    <span className="text-slate-200 text-xs truncate max-w-md sm:max-w-lg">
                      {log.text}
                    </span>
                  </div>

                  <span className="text-emerald-400 text-[11px] font-bold shrink-0 self-end sm:self-auto">
                    ✓ {log.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 4: REPORTS & EXPORT HUB (Teacher names & project metadata removed)
          ========================================================================= */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-purple-600" />
                <span>Platform Reports & Export Hub</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Download structured audit logs, partner verification ledgers, and municipal food rescue metrics.
              </p>
            </div>

            <button
              onClick={handleExportCsv}
              className="px-5 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs shadow-md shadow-purple-700/20 cursor-pointer transition-all flex items-center gap-2 self-start sm:self-auto"
            >
              <Download className="w-4 h-4" />
              <span>Export Audit Data (CSV)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-black text-slate-900">
                Operational Compliance Checklist
              </h3>

              <div className="space-y-3 text-xs text-slate-600">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <strong className="text-purple-900 block mb-0.5">Partner Verification & Access Control:</strong>
                  Role-based access protecting Donor, Receiver, and Admin operations via signed tokens.
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <strong className="text-purple-900 block mb-0.5">Real-Time Redistribution Monitoring:</strong>
                  Live tracking across Jaipur food redistribution clusters, active claims, and verified NGOs.
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <strong className="text-purple-900 block mb-0.5">Food Safety & Handover Integrity:</strong>
                  Freshness prediction screening and 6-digit OTP verification on every meal pickup.
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-indigo-50/50 rounded-3xl p-6 border border-purple-100 shadow-xs space-y-4">
              <h3 className="text-sm font-black text-purple-950">
                Jaipur Municipal Impact Summary
              </h3>

              <div className="space-y-2.5 text-xs text-slate-700">
                <p>
                  CareKart establishes a coordinated city-wide bridge across Jaipur, transforming edible food surplus into reliable community nourishment.
                </p>
                <ul className="space-y-1.5 list-disc pl-5 text-slate-600">
                  <li><strong>Community Coverage:</strong> Universal access to safe, nutritious, freshly cooked meals.</li>
                  <li><strong>Waste Prevention:</strong> Reducing commercial food waste across restaurants, messes, and caterers.</li>
                  <li><strong>Total Meals Saved:</strong> {metrics.totalMeals.toLocaleString()} portions diverted from landfills.</li>
                </ul>
              </div>

              <div className="pt-3 border-t border-purple-200/60 flex items-center justify-between text-xs">
                <span className="text-purple-800 font-bold">Region: Jaipur Municipal Network</span>
                <span className="font-mono font-bold text-emerald-700">Status: Active</span>
              </div>
            </div>

          </div>
        </div>
      )}

    </DashboardLayout>
  );
};
