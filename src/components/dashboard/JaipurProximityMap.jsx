import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import {
  MapPin,
  Sparkles,
  Utensils,
  Compass,
  Search,
  Loader2,
  Navigation
} from 'lucide-react';
import {
  DEFAULT_NGO_BASE,
  calculateDistanceKm,
  geocodeAddress
} from '../../services/mapService';

/**
 * Interactive Jaipur Proximity Map (10% External API Integration)
 * Powered by Free OpenStreetMap Tiles, Leaflet & Nominatim Free Geocoding API.
 */
export const JaipurProximityMap = ({
  listings = [],
  onSelectListing,
  userLocation = 'Jagatpura, Jaipur'
}) => {
  const [selectedRadius, setSelectedRadius] = useState(5); // 1, 3, 5, 10 km
  const [activePin, setActivePin] = useState(null);
  const [centerCoords, setCenterCoords] = useState(DEFAULT_NGO_BASE);
  const [areaSearch, setAreaSearch] = useState('');
  const [searchingArea, setSearchingArea] = useState(false);
  const [geoStatus, setGeoStatus] = useState('OpenStreetMap Live Layer');

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);

  // Real Jaipur coordinates for surplus food hubs
  const jaipurHubs = [
    {
      id: 'DON-102',
      title: 'Dal Makhani & Whole Wheat Roti',
      donor: 'Royal Greens Mess',
      location: 'Ramnagaria, Jagatpura, Jaipur',
      lat: 26.8235,
      lng: 75.8685,
      quantity: '40 Portions',
      category: 'Cooked Meal',
      expiry: '3.8 Hours (AI Score 98%)',
      status: 'AVAILABLE'
    },
    {
      id: 'DON-101',
      title: 'Fresh Veg Biryani & Cucumber Raita',
      donor: 'Green Leaf Bistro',
      location: 'Plot 12, Malviya Nagar, Jaipur',
      lat: 26.8549,
      lng: 75.8243,
      quantity: '25 Portions',
      category: 'Cooked Meal',
      expiry: '5.5 Hours (AI Score 96%)',
      status: 'AVAILABLE'
    },
    {
      id: 'DON-103',
      title: 'Fresh Artisan Multi-Grain Loaves & Dinner Rolls',
      donor: 'Jaipur Bakers Hub',
      location: 'Sector 3, Malviya Nagar, Jaipur',
      lat: 26.8582,
      lng: 75.8185,
      quantity: '18 Packs',
      category: 'Bakery & Bread',
      expiry: '14 Hours (Packaged)',
      status: 'AVAILABLE'
    },
    {
      id: 'DON-105',
      title: 'Vegetable Khichdi & Cooling Buttermilk',
      donor: 'Central Kitchen Trust',
      location: 'Sector 5, Mansarovar, Jaipur',
      lat: 26.8595,
      lng: 75.7695,
      quantity: '40 Portions',
      category: 'Cooked Meal',
      expiry: '3.0 Hours (Urgent)',
      status: 'AVAILABLE'
    },
    {
      id: 'DON-104',
      title: 'Steamed Basmati Rice & Paneer Butter Masala',
      donor: 'Spice Garden Banquets',
      location: 'Queens Road, Vaishali Nagar, Jaipur',
      lat: 26.9114,
      lng: 75.7445,
      quantity: '30 Portions',
      category: 'Cooked Meal',
      expiry: '4.5 Hours (AI Score 93%)',
      status: 'AVAILABLE'
    }
  ].map((hub) => {
    const dist = calculateDistanceKm(centerCoords.lat, centerCoords.lng, hub.lat, hub.lng);
    return {
      ...hub,
      distance: dist,
      distanceText: `${dist} km`
    };
  });

  const filteredHubs = jaipurHubs.filter((h) => h.distance <= selectedRadius);

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [centerCoords.lat, centerCoords.lng],
      zoom: 12,
      zoomControl: true
    });

    // Free OpenStreetMap Tile Layer (No API Key Required)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Re-draw markers and radius circle whenever center or radius changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    map.setView([centerCoords.lat, centerCoords.lng], selectedRadius <= 3 ? 13 : 12);

    // Radius circle overlay
    L.circle([centerCoords.lat, centerCoords.lng], {
      radius: selectedRadius * 1000,
      color: '#d97706',
      weight: 2,
      dashArray: '6 4',
      fillColor: '#f59e0b',
      fillOpacity: 0.12
    }).addTo(group);

    // NGO Base Icon
    const ngoIcon = L.divIcon({
      className: 'carekart-ngo-marker',
      html: `<div style="background:#d97706;color:white;border:2px solid white;border-radius:9999px;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:11px;box-shadow:0 4px 10px rgba(0,0,0,0.3);">NGO</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });

    L.marker([centerCoords.lat, centerCoords.lng], { icon: ngoIcon })
      .bindPopup(`<strong>${centerCoords.name || userLocation}</strong><br/>Active Pickup Hub`)
      .addTo(group);

    // Food Donor Pins
    jaipurHubs.forEach((hub) => {
      const within = hub.distance <= selectedRadius;
      const pinIcon = L.divIcon({
        className: 'carekart-donor-marker',
        html: `<div style="background:${within ? '#059669' : '#64748b'};color:white;border:2px solid white;border-radius:9999px;padding:4px 8px;font-weight:700;font-size:10px;white-space:nowrap;box-shadow:0 3px 8px rgba(0,0,0,0.25);opacity:${within ? 1 : 0.55};">${hub.donor} (${hub.distanceText})</div>`,
        iconSize: [120, 26],
        iconAnchor: [60, 13]
      });

      const marker = L.marker([hub.lat, hub.lng], { icon: pinIcon }).addTo(group);
      marker.on('click', () => {
        setActivePin(hub);
      });
    });
  }, [centerCoords, selectedRadius]);

  const handleSearchArea = async (e) => {
    e.preventDefault();
    if (!areaSearch.trim()) return;
    setSearchingArea(true);
    const result = await geocodeAddress(areaSearch);
    setCenterCoords({
      lat: result.lat,
      lng: result.lng,
      name: result.label
    });
    setGeoStatus(`Centered via ${result.source || 'OpenStreetMap'}`);
    setSearchingArea(false);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden space-y-4 p-6">

      {/* Map Control Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
              <Compass className="w-3 h-3 text-amber-600" />
              <span>Free OpenStreetMap & Leaflet API</span>
            </span>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              {geoStatus}
            </span>
          </div>
          <h3 className="text-lg font-black text-slate-900">
            Jaipur Food Redistribution Proximity Map
          </h3>
          <p className="text-xs text-slate-500">
            Active Hub: <strong className="text-slate-800">{centerCoords.name || userLocation}</strong> • Showing <strong>{filteredHubs.length} listings</strong> within <strong>{selectedRadius} km</strong>
          </p>
        </div>

        {/* Search Neighborhood + Radius Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <form onSubmit={handleSearchArea} className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={areaSearch}
              onChange={(e) => setAreaSearch(e.target.value)}
              placeholder="Locate Jaipur area (e.g. Mansarovar)..."
              className="pl-8 pr-16 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:border-amber-500 outline-hidden w-full sm:w-56"
            />
            <button
              type="submit"
              disabled={searchingArea}
              className="absolute right-1.5 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-amber-600 text-white text-[10px] font-bold cursor-pointer transition-colors"
            >
              {searchingArea ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Locate'}
            </button>
          </form>

          <div className="flex items-center gap-1 p-1 rounded-2xl bg-slate-100 self-start sm:self-auto">
            <span className="text-[11px] font-bold text-slate-400 uppercase px-2">Radius:</span>
            {[1, 3, 5, 10].map((r) => (
              <button
                key={r}
                onClick={() => setSelectedRadius(r)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedRadius === r
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r} km
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Leaflet OpenStreetMap Canvas */}
      <div className="relative w-full h-[420px] sm:h-[480px] rounded-2xl overflow-hidden border border-slate-200 shadow-inner">
        <div ref={mapContainerRef} className="w-full h-full z-10" />

        {/* Selected Hub Floating Preview Overlay */}
        {activePin && (
          <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-80 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-slate-200 text-slate-800 z-[400] animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  {activePin.distanceText} away
                </span>
                <h4 className="font-black text-sm text-slate-900 mt-1">{activePin.title}</h4>
                <p className="text-xs text-slate-600 font-medium">
                  {activePin.donor} • {activePin.quantity}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">{activePin.location}</p>
              </div>
              <button
                onClick={() => setActivePin(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-emerald-700 font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                {activePin.expiry}
              </span>

              <button
                onClick={() => {
                  const matchedListing =
                    listings.find((l) => l.id === activePin.id) || {
                      ...activePin,
                      donorName: activePin.donor,
                      address: activePin.location,
                      expiryStatus: activePin.expiry
                    };
                  if (onSelectListing) onSelectListing(matchedListing);
                  setActivePin(null);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs shadow-xs cursor-pointer transition-all"
              >
                Claim This Item
              </button>
            </div>
          </div>
        )}

        {/* Map Legend Overlay */}
        <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md text-slate-800 p-3 rounded-xl border border-slate-200 text-[11px] space-y-1.5 hidden sm:block z-[400] shadow-md">
          <div className="flex items-center gap-2 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
            <span>NGO Base Hub</span>
          </div>
          <div className="flex items-center gap-2 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            <span>Food Donor within {selectedRadius} km</span>
          </div>
        </div>
      </div>

      {/* Quick Nearby Hub List below map */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
        {filteredHubs.slice(0, 3).map((hub) => (
          <button
            key={hub.id}
            type="button"
            onClick={() => setActivePin(hub)}
            className="text-left p-3 rounded-2xl bg-slate-50 hover:bg-amber-50/60 border border-slate-200/80 hover:border-amber-300 transition-all cursor-pointer flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">{hub.donor}</p>
              <p className="text-[11px] text-slate-500 truncate">{hub.title}</p>
            </div>
            <span className="shrink-0 text-[11px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full">
              {hub.distanceText}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
