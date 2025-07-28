"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { GetAllProductsStocks } from "@/service/dashboardService";

export const description = "A bar chart displaying product stock amounts";

const chartConfig = {
  stockAmount: {
    label: "Stock Amount",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

export function ChartBarInteractive() {
  const [stockDetails, setStockDetails] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchStockDetails = async () => {
      try {
        setIsLoading(true);
        const data = await GetAllProductsStocks();
        // Ensure data is an array; if not, default to empty array
        setStockDetails(Array.isArray(data) ? data : []);
        setIsLoading(false);
      } catch (err) {
        setError("Failed to load stock data");
        setIsLoading(false);
        setStockDetails([]);
      }
    };

    fetchStockDetails();
  }, []);

  const chartData = React.useMemo(() => {
    if (!stockDetails || !Array.isArray(stockDetails)) {
      return [];
    }
    return stockDetails.map((product: any) => ({
      name: product.name || "Unknown",
      stockAmount: product.stock?.stockAmount || 0,
    }));
  }, [stockDetails]);

  const totalStock = React.useMemo(
    () => chartData.reduce((acc, curr) => acc + curr.stockAmount, 0),
    [chartData],
  );

  if (isLoading) {
    return (
      <Card className="py-0">
        <CardHeader>
          <CardTitle>Product Stocks</CardTitle>
          <CardDescription>Loading stock data...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="py-0">
        <CardHeader>
          <CardTitle>Product Stocks</CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="py-0">
      <CardHeader className="flex flex-col items-stretch border-b !p-0 sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 pt-4 pb-3 sm:!py-0">
          <CardTitle>Product Stocks</CardTitle>
          <CardDescription>
            Total stocks recorded in the system: {totalStock.toLocaleString()}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="px-2 sm:p-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <BarChart
            accessibilityLayer
            data={chartData}
            margin={{
              left: 12,
              right: 12,
              top: 12,
              bottom: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => value}
            />
            <YAxis tickLine={false} axisLine={false} tickMargin={8} />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  className="w-[150px]"
                  nameKey="stockAmount"
                  labelFormatter={(value) => value}
                />
              }
            />
            <Bar dataKey="stockAmount" fill={chartConfig.stockAmount.color} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
