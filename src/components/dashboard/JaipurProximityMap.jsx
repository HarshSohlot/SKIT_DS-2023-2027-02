import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import L from 'leaflet';
import {
  Sparkles,
  Compass,
  Search,
  Loader2,
  Crosshair,
  ExternalLink,
  Route,
  Clock
} from 'lucide-react';
import {
  DEFAULT_NGO_BASE,
  calculateDistanceKm,
  geocodeAddress,
  reverseGeocode,
  getBrowserLocation,
  resolveListingCoords,
  getOpenStreetMapDirectionsUrl,
  fetchDrivingRoute
} from '../../services/mapService';

/**
 * Interactive Jaipur Proximity Map (45% External API Integration)
 * Features:
 * - Free OpenStreetMap Tiles & Leaflet
 * - Nominatim Search & Click-on-Map Reverse Geocoding
 * - Browser GPS Relocation
 * - Free OSRM Driving Route Polyline & ETA Display
 */
export const JaipurProximityMap = ({
  listings = [],
  onSelectListing,
  userLocation = 'Jagatpura, Jaipur'
}) => {
  const [selectedRadius, setSelectedRadius] = useState(5);
  const [activePin, setActivePin] = useState(null);
  const [routeInfo, setRouteInfo] = useState(null);
  const [loadingRoute, setLoadingRoute] = useState(false);

  const [centerCoords, setCenterCoords] = useState(DEFAULT_NGO_BASE);
  const [areaSearch, setAreaSearch] = useState('');
  const [searchingArea, setSearchingArea] = useState(false);
  const [locatingGps, setLocatingGps] = useState(false);
  const [geoStatus, setGeoStatus] = useState('OpenStreetMap Live Layer');

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);
  const routeLayerRef = useRef(null);

  const mapHubs = useMemo(() => {
    const sourceList = (listings || []).filter((l) => l.status !== 'COMPLETED');
    return sourceList.map((item) => {
      const coords = resolveListingCoords(item);
      const dist = calculateDistanceKm(centerCoords.lat, centerCoords.lng, coords.lat, coords.lng);
      return {
        ...item,
        donor: item.donorName || 'Partner Kitchen',
        location: item.pickupLocation || item.address || 'Jaipur',
        lat: coords.lat,
        lng: coords.lng,
        distance: dist,
        distanceText: `${dist} km`,
        expiry: item.expiryEstimate || item.expiryStatus || 'Fresh'
      };
    });
  }, [listings, centerCoords]);

  const filteredHubs = useMemo(
    () => mapHubs.filter((h) => h.distance <= selectedRadius),
    [mapHubs, selectedRadius]
  );

  // Initialize Leaflet Map once with Click-to-Relocate Reverse Geocoding
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [DEFAULT_NGO_BASE.lat, DEFAULT_NGO_BASE.lng],
      zoom: 12,
      zoomControl: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    routeLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    map.on('click', async (e) => {
      const { lat, lng } = e.latlng;
      setActivePin(null);
      setRouteInfo(null);
      setGeoStatus('Updating hub location...');
      const rev = await reverseGeocode(lat, lng);
      setCenterCoords({ lat, lng, name: rev.label });
      setGeoStatus(`Moved via ${rev.source}`);
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
      routeLayerRef.current = null;
    };
  }, []);

  const handleLoadRoute = useCallback(async (hub) => {
    if (!hub) return;
    setLoadingRoute(true);
    const route = await fetchDrivingRoute(centerCoords.lat, centerCoords.lng, hub.lat, hub.lng);
    setRouteInfo(route);
    setLoadingRoute(false);
  }, [centerCoords.lat, centerCoords.lng]);

  // Re-draw markers and radius circle cleanly when listings, center, or radius change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    map.setView([centerCoords.lat, centerCoords.lng], selectedRadius <= 3 ? 13 : 12);

    L.circle([centerCoords.lat, centerCoords.lng], {
      radius: selectedRadius * 1000,
      color: '#d97706',
      weight: 2,
      dashArray: '6 4',
      fillColor: '#f59e0b',
      fillOpacity: 0.12
    }).addTo(group);

    const ngoIcon = L.divIcon({
      className: 'carekart-ngo-marker',
      html: `<div style="background:#d97706;color:white;border:2px solid white;border-radius:9999px;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:11px;box-shadow:0 4px 10px rgba(0,0,0,0.3);">NGO</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });

    L.marker([centerCoords.lat, centerCoords.lng], { icon: ngoIcon })
      .bindPopup(`<strong>${centerCoords.name || userLocation}</strong><br/>Active Pickup Hub`)
      .addTo(group);

    mapHubs.forEach((hub) => {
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
        handleLoadRoute(hub);
      });
    });
  }, [centerCoords, selectedRadius, mapHubs, userLocation, handleLoadRoute]);

  // Draw OSRM live route polyline whenever routeInfo changes
  useEffect(() => {
    const routeLayer = routeLayerRef.current;
    if (!routeLayer) return;
    routeLayer.clearLayers();

    if (routeInfo && Array.isArray(routeInfo.coordinates) && routeInfo.coordinates.length > 1) {
      L.polyline(routeInfo.coordinates, {
        color: '#059669',
        weight: 4,
        opacity: 0.85,
        dashArray: routeInfo.source === 'OSRM Live Route' ? undefined : '8 6'
      }).addTo(routeLayer);
    }
  }, [routeInfo]);

  const handleSearchArea = async (e) => {
    e.preventDefault();
    if (!areaSearch.trim()) return;
    setSearchingArea(true);
    setActivePin(null);
    setRouteInfo(null);
    const result = await geocodeAddress(areaSearch);
    setCenterCoords({
      lat: result.lat,
      lng: result.lng,
      name: result.label
    });
    setGeoStatus(`Centered via ${result.source || 'OpenStreetMap'}`);
    setSearchingArea(false);
  };

  const handleUseMyGps = async () => {
    setLocatingGps(true);
    setActivePin(null);
    setRouteInfo(null);
    const pos = await getBrowserLocation();
    const rev = await reverseGeocode(pos.lat, pos.lng);
    setCenterCoords({
      lat: pos.lat,
      lng: pos.lng,
      name: rev.label
    });
    setGeoStatus(pos.usedFallback ? 'Centered at Jaipur Hub' : `GPS • ${rev.source}`);
    setLocatingGps(false);
  };

  const handleFitAllPins = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const points = [
      [centerCoords.lat, centerCoords.lng],
      ...mapHubs.map((h) => [h.lat, h.lng])
    ];
    if (points.length > 1) {
      map.fitBounds(L.latLngBounds(points), { padding: [40, 40] });
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden space-y-4 p-6">

      {/* Map Control Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
              <Compass className="w-3 h-3 text-amber-600" />
              <span>OpenStreetMap, Nominatim &amp; OSRM Routing API</span>
            </span>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              {geoStatus}
            </span>
          </div>
          <h3 className="text-lg font-black text-slate-900">
            Jaipur Food Redistribution Proximity Map
          </h3>
          <p className="text-xs text-slate-500">
            Active Hub: <strong className="text-slate-800">{centerCoords.name || userLocation}</strong> • Showing <strong>{filteredHubs.length} listings</strong> within <strong>{selectedRadius} km</strong> (Click map to relocate hub)
          </p>
        </div>

        {/* Search Neighborhood + GPS + Radius Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <form onSubmit={handleSearchArea} className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={areaSearch}
              onChange={(e) => setAreaSearch(e.target.value)}
              placeholder="Locate Jaipur area (e.g. Mansarovar)..."
              className="pl-8 pr-16 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:border-amber-500 outline-hidden w-52 sm:w-56"
            />
            <button
              type="submit"
              disabled={searchingArea}
              className="absolute right-1.5 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-amber-600 text-white text-[10px] font-bold cursor-pointer transition-colors"
            >
              {searchingArea ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Locate'}
            </button>
          </form>

          <button
            type="button"
            onClick={handleUseMyGps}
            disabled={locatingGps}
            className="px-3 py-2 rounded-xl border border-slate-200 hover:border-amber-400 bg-slate-50 hover:bg-amber-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            title="Center map using browser GPS & reverse geocoding"
          >
            {locatingGps ? <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-600" /> : <Crosshair className="w-3.5 h-3.5 text-amber-600" />}
            <span>Use GPS</span>
          </button>

          <button
            type="button"
            onClick={handleFitAllPins}
            className="px-3 py-2 rounded-xl border border-slate-200 hover:border-emerald-400 bg-slate-50 hover:bg-emerald-50 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
            title="Fit all Jaipur donor listings in view"
          >
            Fit Pins
          </button>

          <div className="flex items-center gap-1 p-1 rounded-2xl bg-slate-100">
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

        {/* Selected Hub Floating Preview Overlay with OSRM Route Info */}
        {activePin && (
          <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-88 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-slate-200 text-slate-800 z-[400] animate-in fade-in slide-in-from-bottom-2 duration-200 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    {activePin.distanceText} straight
                  </span>
                  {loadingRoute ? (
                    <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" /> Routing...
                    </span>
                  ) : routeInfo ? (
                    <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {routeInfo.distanceKm} km • ~{routeInfo.durationMins} mins
                    </span>
                  ) : null}
                </div>

                <h4 className="font-black text-sm text-slate-900 mt-1.5">{activePin.title}</h4>
                <p className="text-xs text-slate-600 font-medium">
                  {activePin.donor} • {activePin.quantity}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">{activePin.location}</p>
              </div>
              <button
                onClick={() => {
                  setActivePin(null);
                  setRouteInfo(null);
                }}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {routeInfo && (
              <div className="px-2.5 py-1.5 rounded-xl bg-emerald-50/80 border border-emerald-100 text-[11px] text-emerald-800 font-semibold flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Route className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{routeInfo.source}</span>
                </span>
                <span>ETA ~{routeInfo.durationMins} mins</span>
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
              <a
                href={getOpenStreetMapDirectionsUrl(centerCoords.lat, centerCoords.lng, activePin.lat, activePin.lng)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-slate-600 hover:text-emerald-700 font-bold text-[11px]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Route</span>
              </a>

              <div className="flex items-center gap-2">
                <span className="text-emerald-700 font-bold flex items-center gap-1 text-[11px]">
                  <Sparkles className="w-3 h-3" />
                  {activePin.expiry}
                </span>

                <button
                  onClick={() => {
                    const matchedListing =
                      listings.find((l) => l.id === activePin.id) || activePin;
                    if (onSelectListing) onSelectListing(matchedListing);
                    setActivePin(null);
                    setRouteInfo(null);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs shadow-xs cursor-pointer transition-all"
                >
                  Claim
                </button>
              </div>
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
          <div className="flex items-center gap-2 font-semibold">
            <span className="w-4 h-0.5 bg-emerald-600" />
            <span>OSRM Pickup Route</span>
          </div>
        </div>
      </div>

      {/* Quick Nearby Hub List below map */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
        {filteredHubs.slice(0, 3).map((hub) => (
          <button
            key={hub.id}
            type="button"
            onClick={() => {
              setActivePin(hub);
              handleLoadRoute(hub);
            }}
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
