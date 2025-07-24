import { DashboardStats } from "@/components/DashboardStats";
import { DashboardCharts } from "@/components/DashboardCharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { ChartBarInteractive } from "@/components/stoksChart";

const Dashboard = () => {
  const { currentUser } = useAuth();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome, {currentUser?.username}! Here's what's happening in your farm
          management system.
        </p>
      </div>

      <DashboardStats />
      <ChartBarInteractive />
      <DashboardCharts />
      <div className="grid gap-4 md:grid-cols-2"></div>
    </div>
  );
};

export default Dashboard;
