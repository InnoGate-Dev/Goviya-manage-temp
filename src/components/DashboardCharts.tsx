
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { useEffect, useState } from 'react';
import { getMonthlyData, getHarvestTypeData, getAdvertisementData } from '@/service/dashboardService';

// Define interfaces for chart data
interface MonthlyData {
  month: string;
  farmers: number;
  requests: number;
}

interface HarvestTypeData {
  name: string;
  value: number;
  color: string;
}

interface AdvertisementData {
  category: string;
  count: number;
}

const chartConfig = {
  farmers: {
    label: "Farmers",
    color: "#22c55e",
  },
  requests: {
    label: "Harvest Requests",
    color: "#3b82f6",
  },
};

export const DashboardCharts = () => {
  const [monthlyFarmersData, setMonthlyFarmersData] = useState<MonthlyData[]>([]);
  const [harvestTypeData, setHarvestTypeData] = useState<HarvestTypeData[]>([]);
  const [advertisementData, setAdvertisementData] = useState<AdvertisementData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        // Fetch all chart data in parallel
        const [monthlyData, harvestData, adsData] = await Promise.all([
          getMonthlyData(),
          getHarvestTypeData(),
          getAdvertisementData()
        ]);

        setMonthlyFarmersData(monthlyData);
        setHarvestTypeData(harvestData);
        setAdvertisementData(adsData);
      } catch (error) {
        console.error('Error fetching chart data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, []);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Farmers Growth Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Farmers Growth Trend</CardTitle>
          <CardDescription>Monthly farmer registrations and harvest requests</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyFarmersData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis yAxisId="left" orientation="left" />
                <YAxis yAxisId="right" orientation="right" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="farmers" 
                  stroke="var(--color-farmers)" 
                  strokeWidth={2}
                  dot={{ fill: "var(--color-farmers)" }}
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="requests" 
                  stroke="var(--color-requests)" 
                  strokeWidth={2}
                  dot={{ fill: "var(--color-requests)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Harvest Types Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Harvest Distribution</CardTitle>
          <CardDescription>Breakdown of harvest types by percentage</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={harvestTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${percent.toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {harvestTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Advertisement Categories */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Advertisement Categories</CardTitle>
          <CardDescription>Distribution of active advertisements by category</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={advertisementData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar 
                  dataKey="count" 
                  fill="#22c55e"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
};
