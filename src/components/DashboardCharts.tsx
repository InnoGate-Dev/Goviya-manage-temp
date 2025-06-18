
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

// Sample data for charts
const monthlyFarmersData = [
  { month: 'Jan', farmers: 1050, requests: 18 },
  { month: 'Feb', farmers: 1120, requests: 22 },
  { month: 'Mar', farmers: 1180, requests: 19 },
  { month: 'Apr', farmers: 1200, requests: 25 },
  { month: 'May', farmers: 1230, requests: 20 },
  { month: 'Jun', farmers: 1247, requests: 23 },
];

const harvestTypeData = [
  { name: 'Rice', value: 45, color: '#22c55e' },
  { name: 'Wheat', value: 25, color: '#f59e0b' },
  { name: 'Corn', value: 20, color: '#3b82f6' },
  { name: 'Other', value: 10, color: '#8b5cf6' },
];

const advertisementData = [
  { category: 'Equipment', count: 8 },
  { category: 'Seeds', count: 4 },
  { category: 'Fertilizer', count: 2 },
  { category: 'Services', count: 1 },
];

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
