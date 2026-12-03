import donorKitchenImg from '../assets/carekart-donor-kitchen.jpg';
import communitySharingImg from '../assets/carekart-community-sharing.jpg';
import dishPlatterImg from '../assets/carekart-dish-platter.jpg';

/**
 * Centralized Media Assets for CareKart
 * Bundles custom-generated local photography across every page so visuals always load fast & cleanly.
 */
export const MEDIA_ASSETS = {
  donorKitchen: donorKitchenImg,
  heroFoodSharing: dishPlatterImg,
  communityRelief: communitySharingImg,
  volunteerLogistics: communitySharingImg,
  authFoodBanner: dishPlatterImg,
  adminOverviewBanner: communitySharingImg,
};

/**
 * Resolve an appetizing food photo based on dish title or category
 */
export function getFoodImage(item = {}) {
  const title = (item.title || '').toLowerCase();
  const category = (item.foodType || item.category || '').toLowerCase();

  if (title.includes('biryani') || title.includes('dal') || title.includes('paneer') || title.includes('roti')) {
    return dishPlatterImg;
  }
  if (category.includes('bakery') || title.includes('bread') || title.includes('loaf') || title.includes('roll')) {
    return 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80';
  }
  if (title.includes('khichdi') || title.includes('sambhar')) {
    return 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=700&q=80';
  }
  if (category.includes('dairy') || category.includes('sweet') || title.includes('gulab') || title.includes('kheer')) {
    return 'https://images.unsplash.com/photo-1589119908995-c6837fa14848?auto=format&fit=crop&w=700&q=80';
  }
  if (category.includes('fruit') || category.includes('vegetable') || title.includes('salad')) {
    return 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=80';
  }
  return dishPlatterImg;
}
