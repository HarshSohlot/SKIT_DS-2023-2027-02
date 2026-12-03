import axios from 'axios';

/**
 * CareKart External Map API Integration (10% Milestone)
 * Uses 100% Free OpenStreetMap Nominatim Geocoding & OSM Tile Services (Zero API Key Required).
 */

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';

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
 * Geocode a Jaipur address via Free OpenStreetMap Nominatim API
 * Falls back cleanly to cached Jaipur neighborhood coordinates if offline.
 */
export async function geocodeAddress(query) {
  if (!query || !query.trim()) {
    return DEFAULT_NGO_BASE;
  }

  // Check local cache first for instant response
  const cachedKey = Object.keys(JAIPUR_LOCATIONS).find((key) =>
    query.toLowerCase().includes(key.split(',')[0].toLowerCase())
  );

  try {
    const response = await axios.get(NOMINATIM_URL, {
      params: {
        q: `${query}, Jaipur, Rajasthan, India`,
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
    return { ...JAIPUR_LOCATIONS[cachedKey], source: 'Local Jaipur Geo-Cache' };
  }

  return { ...DEFAULT_NGO_BASE, source: 'Default Hub' };
}
