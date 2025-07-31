import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GetUnreadMessagesCount } from "@/service/admessage";
import { GetAdvertismentCount } from "@/service/advertisementServies";
import { GetTotalFarmer } from "@/service/farmerdetail";
import { GetTotalHarvestNotifications } from "@/service/harvestrequest";
import { GetTotalProducts } from "@/service/productService";
import { Users, FileText, Megaphone, AlertCircle, Box } from "lucide-react";
import { useEffect, useState } from "react";

interface StatsData {
  activeFarmers: number;
  harvestRequests: number;
  advertisements: number;
  unreadMessages: number;
  products: number;
}

export const DashboardStats = () => {
  const [stats, setStats] = useState<StatsData>({
    activeFarmers: 0,
    harvestRequests: 0,
    advertisements: 0,
    unreadMessages: 0,
    products: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);

        // Fetch all stats concurrently
        const [
          harvestRequestCount,
          advertisementsCount,
          farmerCount,
          unreadMessagesCount,
          productsCount,
        ] = await Promise.all([
          GetTotalHarvestNotifications(),
          GetAdvertismentCount(),
          GetTotalFarmer(),
          GetUnreadMessagesCount(),
          GetTotalProducts(),
        ]);

        setStats({
          activeFarmers: farmerCount,
          harvestRequests: harvestRequestCount,
          advertisements: advertisementsCount,
          unreadMessages: unreadMessagesCount,
          products: productsCount,
        });
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
        // Keep default values (0) if there's an error
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Suppliers</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {loading ? "..." : stats.activeFarmers}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            New Notifications
          </CardTitle>
          <FileText className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {loading ? "..." : stats.harvestRequests}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Advertisements</CardTitle>
          <Megaphone className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {loading ? "..." : stats.advertisements}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Unread Messages</CardTitle>
          <AlertCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {loading ? "..." : stats.unreadMessages}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Products</CardTitle>
          <Box className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {loading ? "..." : stats.products}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
