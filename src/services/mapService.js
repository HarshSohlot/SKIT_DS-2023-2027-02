import axios from 'axios';

/**
 * CareKart External Map API Integration (45% Milestone)
 * Uses 100% Free OpenStreetMap Nominatim Geocoding, Reverse Geocoding & OSRM Public Routing (Zero API Key Required).
 */

const NOMINATIM_SEARCH_URL = 'https://nominatim.openstreetmap.org/search';
const NOMINATIM_REVERSE_URL = 'https://nominatim.openstreetmap.org/reverse';
const OSRM_ROUTE_URL = 'https://router.project-osrm.org/route/v1/driving';

// Verified Jaipur Geospatial Coordinates Cache (Fallback when offline or rate-limited)
export const JAIPUR_LOCATIONS = {
  'Jagatpura, Jaipur': { lat: 26.8295, lng: 75.8648, label: 'Jagatpura, Jaipur' },
  'Ramnagaria, Jagatpura, Jaipur': { lat: 26.8235, lng: 75.8685, label: 'Ramnagaria, Jagatpura' },
  'Malviya Nagar, Jaipur': { lat: 26.8549, lng: 75.8243, label: 'Malviya Nagar, Jaipur' },
  'Sector 3, Malviya Nagar, Jaipur': { lat: 26.8582, lng: 75.8185, label: 'Sector 3, Malviya Nagar' },
  'Mansarovar, Jaipur': { lat: 26.8682, lng: 75.7621, label: 'Mansarovar, Jaipur' },
  'Sector 5, Mansarovar, Jaipur': { lat: 26.8595, lng: 75.7695, label: 'Sector 5, Mansarovar' },
  'Vaishali Nagar, Jaipur': { lat: 26.9114, lng: 75.7445, label: 'Vaishali Nagar, Jaipur' },
  'Sindhi Camp, Jaipur': { lat: 26.9221, lng: 75.7988, label: 'Sindhi Camp, Jaipur' },
  'C-Scheme, Jaipur': { lat: 26.9052, lng: 75.8005, label: 'C-Scheme, Jaipur' },
  'Tonk Road, Jaipur': { lat: 26.8645, lng: 75.8012, label: 'Tonk Road, Jaipur' },
  'Raja Park, Jaipur': { lat: 26.8973, lng: 75.8292, label: 'Raja Park, Jaipur' },
};

export const DEFAULT_NGO_BASE = {
  lat: 26.8275,
  lng: 75.8615,
  name: 'Asha Food Relief Hub (Jagatpura)',
};

/**
 * Calculate geodesic distance in kilometers between two coordinates (Haversine formula)
 */
export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

/**
 * Resolve coordinates for any food listing object using explicit lat/lng or neighborhood matching
 */
export function resolveListingCoords(item = {}) {
  if (typeof item.lat === 'number' && typeof item.lng === 'number') {
    return { lat: item.lat, lng: item.lng };
  }

  const addr = (item.pickupLocation || item.address || '').toLowerCase();
  const matchedKey = Object.keys(JAIPUR_LOCATIONS).find((key) =>
    addr.includes(key.split(',')[0].toLowerCase())
  );

  if (matchedKey) {
    const base = JAIPUR_LOCATIONS[matchedKey];
    const hash = (item.id || '').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const offsetLat = ((hash % 7) - 3) * 0.0012;
    const offsetLng = (((hash * 3) % 7) - 3) * 0.0012;
    return {
      lat: Number((base.lat + offsetLat).toFixed(4)),
      lng: Number((base.lng + offsetLng).toFixed(4)),
    };
  }

  return { lat: DEFAULT_NGO_BASE.lat + 0.015, lng: DEFAULT_NGO_BASE.lng - 0.015 };
}

/**
 * Geocode a Jaipur address via Free OpenStreetMap Nominatim API
 * Falls back cleanly to cached Jaipur neighborhood coordinates if offline.
 */
export async function geocodeAddress(query) {
  if (!query || !query.trim()) {
    return DEFAULT_NGO_BASE;
  }

  const cachedKey = Object.keys(JAIPUR_LOCATIONS).find((key) =>
    query.toLowerCase().includes(key.split(',')[0].toLowerCase())
  );

  try {
    const response = await axios.get(NOMINATIM_SEARCH_URL, {
      params: {
        q: query.toLowerCase().includes('jaipur') ? query : `${query}, Jaipur, Rajasthan, India`,
        format: 'json',
        limit: 1,
      },
      timeout: 4500,
    });

    if (Array.isArray(response.data) && response.data.length > 0) {
      const hit = response.data[0];
      return {
        lat: parseFloat(hit.lat),
        lng: parseFloat(hit.lon),
        label: hit.display_name.split(',').slice(0, 2).join(', '),
        source: 'OpenStreetMap Nominatim',
      };
    }
  } catch (err) {
    console.warn('Nominatim API fallback triggered:', err.message);
  }

  if (cachedKey) {
    return { ...JAIPUR_LOCATIONS[cachedKey], source: 'Jaipur Geo-Cache' };
  }

  return { ...DEFAULT_NGO_BASE, source: 'Default Hub' };
}

/**
 * Fetch up to 4 Jaipur address suggestions via Free OpenStreetMap Nominatim API
 */
export async function geocodeSuggestions(query) {
  const trimmed = (query || '').trim();
  if (!trimmed) return [];

  try {
    const response = await axios.get(NOMINATIM_SEARCH_URL, {
      params: {
        q: trimmed.toLowerCase().includes('jaipur') ? trimmed : `${trimmed}, Jaipur, Rajasthan`,
        format: 'json',
        limit: 4,
      },
      timeout: 3500,
    });

    if (Array.isArray(response.data) && response.data.length > 0) {
      return response.data.map((hit) => ({
        lat: parseFloat(hit.lat),
        lng: parseFloat(hit.lon),
        label: hit.display_name.split(',').slice(0, 3).join(', '),
        source: 'OpenStreetMap',
      }));
    }
  } catch {
    // Fall back to cached Jaipur areas
  }

  return Object.values(JAIPUR_LOCATIONS)
    .filter((loc) => loc.label.toLowerCase().includes(trimmed.toLowerCase()))
    .slice(0, 4)
    .map((loc) => ({ ...loc, source: 'Jaipur Cache' }));
}

/**
 * Reverse geocode coordinates (lat, lng) into a readable place label via Free Nominatim Reverse API
 */
export async function reverseGeocode(lat, lng) {
  try {
    const response = await axios.get(NOMINATIM_REVERSE_URL, {
      params: {
        lat,
        lon: lng,
        format: 'json',
        zoom: 15,
      },
      timeout: 4500,
    });

    if (response.data && response.data.display_name) {
      return {
        label: response.data.display_name.split(',').slice(0, 3).join(', '),
        source: 'OpenStreetMap Reverse API',
      };
    }
  } catch (err) {
    console.warn('Nominatim reverse fallback triggered:', err.message);
  }

  return {
    label: `Jaipur (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
    source: 'GPS Coordinates',
  };
}

/**
 * Fetch driving route polyline, road distance (km), and ETA (minutes)
 * using the 100% Free OSRM Public Routing API (No API key required).
 */
export async function fetchDrivingRoute(fromLat, fromLng, toLat, toLng) {
  try {
    const url = `${OSRM_ROUTE_URL}/${fromLng},${fromLat};${toLng},${toLat}`;
    const response = await axios.get(url, {
      params: {
        overview: 'full',
        geometries: 'geojson',
      },
      timeout: 4500,
    });

    const route = response.data?.routes?.[0];
    if (route && route.geometry?.coordinates) {
      // OSRM GeoJSON uses [lng, lat]; Leaflet polylines expect [lat, lng]
      const latLngs = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
      return {
        coordinates: latLngs,
        distanceKm: Number((route.distance / 1000).toFixed(1)),
        durationMins: Math.max(2, Math.round(route.duration / 60)),
        source: 'OSRM Live Route',
      };
    }
  } catch (err) {
    console.warn('OSRM routing fallback triggered:', err.message);
  }

  const straightKm = calculateDistanceKm(fromLat, fromLng, toLat, toLng);
  return {
    coordinates: [
      [fromLat, fromLng],
      [toLat, toLng],
    ],
    distanceKm: straightKm,
    durationMins: Math.max(3, Math.round(straightKm * 3.2)),
    source: 'Estimated Direct Route',
  };
}

/**
 * Request live browser GPS position with graceful fallback
 */
export function getBrowserLocation() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({ ...DEFAULT_NGO_BASE, usedFallback: true });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          usedFallback: false,
        });
      },
      () => {
        resolve({ ...DEFAULT_NGO_BASE, usedFallback: true });
      },
      { enableHighAccuracy: false, timeout: 5000 }
    );
  });
}

/**
 * Build a free OpenStreetMap OSRM driving directions URL between two coordinates
 */
export function getOpenStreetMapDirectionsUrl(fromLat, fromLng, toLat, toLng) {
  return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${fromLat}%2C${fromLng}%3B${toLat}%2C${toLng}`;
}
