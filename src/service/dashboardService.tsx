import { db } from "../firebase";
import { collection, getDocs, query, where, getCountFromServer } from "firebase/firestore";

// Interface for dashboard statistics
interface DashboardStats {
  activeFarmers: number;
  harvestRequests: number;
  advertisements: number;
  unreadMessages: number;
}

// Interface for monthly data
interface MonthlyData {
  month: string;
  farmers: number;
  requests: number;
}

// Interface for harvest type data
interface HarvestTypeData {
  name: string;
  value: number;
  color: string;
}

// Interface for advertisement category data
interface AdvertisementData {
  category: string;
  count: number;
}

/**
 * Fetches all dashboard statistics
 * @returns Promise with dashboard statistics
 */
export const getDashboardStats = async (): Promise<DashboardStats> => {
  try {
    // Get active farmers count
    const farmersSnapshot = await getCountFromServer(collection(db, "farmers"));
    const activeFarmers = farmersSnapshot.data().count;

    // Get active harvest requests count
    const harvestRequestsQuery = query(
      collection(db, "harvest_notification"),
      where("isActive", "==", true)
    );
    const harvestRequestsSnapshot = await getCountFromServer(harvestRequestsQuery);
    const harvestRequests = harvestRequestsSnapshot.data().count;

    // Get active advertisements count
    const advertisementsSnapshot = await getCountFromServer(collection(db, "explore_ads"));
    const advertisements = advertisementsSnapshot.data().count;

    // Get unread messages count
    const unreadMessagesQuery = query(
      collection(db, "explore_ad_messages"),
      where("isRead", "==", false)
    );
    const unreadMessagesSnapshot = await getCountFromServer(unreadMessagesQuery);
    const unreadMessages = unreadMessagesSnapshot.data().count;

    return {
      activeFarmers,
      harvestRequests,
      advertisements,
      unreadMessages,
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    // Return default values in case of error
    return {
      activeFarmers: 0,
      harvestRequests: 0,
      advertisements: 0,
      unreadMessages: 0,
    };
  }
};

/**
 * Fetches monthly data for farmers and harvest requests
 * @returns Promise with monthly data
 */
export const getMonthlyData = async (): Promise<MonthlyData[]> => {
  try {
    // In a real implementation, we would query Firestore with date filters
    // For now, we'll return mock data that would be replaced with real data
    
    // This would be replaced with actual Firestore queries that aggregate data by month
    const monthlyData: MonthlyData[] = [
      { month: 'Jan', farmers: 0, requests: 0 },
      { month: 'Feb', farmers: 0, requests: 0 },
      { month: 'Mar', farmers: 0, requests: 0 },
      { month: 'Apr', farmers: 0, requests: 0 },
      { month: 'May', farmers: 0, requests: 0 },
      { month: 'Jun', farmers: 0, requests: 0 },
    ];

    // Get all farmers
    const farmersSnapshot = await getDocs(collection(db, "farmers"));
    const farmers = farmersSnapshot.docs.map(doc => {
      return { id: doc.id, ...doc.data() };
    });

    // Get all harvest requests
    const harvestRequestsSnapshot = await getDocs(collection(db, "harvest_notification"));
    const harvestRequests = harvestRequestsSnapshot.docs.map(doc => {
      return { id: doc.id, ...doc.data() };
    });

    // Process farmers data by month
    farmers.forEach(farmer => {
      if (farmer.createdAt) {
        const date = new Date(farmer.createdAt.seconds * 1000);
        const month = date.toLocaleString('default', { month: 'short' });
        const monthIndex = monthlyData.findIndex(data => data.month === month);
        if (monthIndex !== -1) {
          monthlyData[monthIndex].farmers++;
        }
      }
    });

    // Process harvest requests data by month
    harvestRequests.forEach(request => {
      if (request.createdAt) {
        const date = new Date(request.createdAt.seconds * 1000);
        const month = date.toLocaleString('default', { month: 'short' });
        const monthIndex = monthlyData.findIndex(data => data.month === month);
        if (monthIndex !== -1) {
          monthlyData[monthIndex].requests++;
        }
      }
    });

    return monthlyData;
  } catch (error) {
    console.error("Error fetching monthly data:", error);
    // Return default values in case of error
    return [
      { month: 'Jan', farmers: 0, requests: 0 },
      { month: 'Feb', farmers: 0, requests: 0 },
      { month: 'Mar', farmers: 0, requests: 0 },
      { month: 'Apr', farmers: 0, requests: 0 },
      { month: 'May', farmers: 0, requests: 0 },
      { month: 'Jun', farmers: 0, requests: 0 },
    ];
  }
};

/**
 * Fetches harvest type distribution data
 * @returns Promise with harvest type data
 */
export const getHarvestTypeData = async (): Promise<HarvestTypeData[]> => {
  try {
    // Get all harvest requests
    const harvestRequestsSnapshot = await getDocs(collection(db, "harvest_notification"));
    const harvestRequests = harvestRequestsSnapshot.docs.map(doc => {
      return { id: doc.id, ...doc.data() };
    });

    // Count harvest types
    const harvestTypeCounts = {};
    harvestRequests.forEach(request => {
      if (request.products && Array.isArray(request.products)) {
        request.products.forEach(product => {
          if (product.name) {
            harvestTypeCounts[product.name] = (harvestTypeCounts[product.name] || 0) + 1;
          }
        });
      }
    });

    // Define colors for common harvest types
    const colors = {
      'Rice': '#22c55e',
      'Wheat': '#f59e0b',
      'Corn': '#3b82f6',
      'Other': '#8b5cf6'
    };

    // Convert to array format needed for chart
    const harvestTypeData: HarvestTypeData[] = Object.entries(harvestTypeCounts)
      .map(([name, count]) => ({
        name,
        value: count as number,
        color: colors[name] || '#8b5cf6' // Use 'Other' color if not defined
      }));

    // If no data, return default
    if (harvestTypeData.length === 0) {
      return [
        { name: 'No Data', value: 1, color: '#d1d5db' }
      ];
    }

    return harvestTypeData;
  } catch (error) {
    console.error("Error fetching harvest type data:", error);
    // Return default values in case of error
    return [
      { name: 'Rice', value: 0, color: '#22c55e' },
      { name: 'Wheat', value: 0, color: '#f59e0b' },
      { name: 'Corn', value: 0, color: '#3b82f6' },
      { name: 'Other', value: 0, color: '#8b5cf6' },
    ];
  }
};

/**
 * Fetches advertisement category data
 * @returns Promise with advertisement category data
 */
export const getAdvertisementData = async (): Promise<AdvertisementData[]> => {
  try {
    // Get all advertisements
    const adsSnapshot = await getDocs(collection(db, "explore_ads"));
    const ads = adsSnapshot.docs.map(doc => {
      return { id: doc.id, ...doc.data() };
    });

    // Count advertisement categories
    const categoryCounts = {};
    ads.forEach(ad => {
      if (ad.category) {
        categoryCounts[ad.category] = (categoryCounts[ad.category] || 0) + 1;
      }
    });

    // Convert to array format needed for chart
    const advertisementData: AdvertisementData[] = Object.entries(categoryCounts)
      .map(([category, count]) => ({
        category,
        count: count as number
      }));

    // If no data, return default
    if (advertisementData.length === 0) {
      return [
        { category: 'No Data', count: 0 }
      ];
    }

    return advertisementData;
  } catch (error) {
    console.error("Error fetching advertisement data:", error);
    // Return default values in case of error
    return [
      { category: 'Equipment', count: 0 },
      { category: 'Seeds', count: 0 },
      { category: 'Fertilizer', count: 0 },
      { category: 'Services', count: 0 },
    ];
  }
};