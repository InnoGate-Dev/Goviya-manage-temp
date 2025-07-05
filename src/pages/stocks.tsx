import React, { useState, useEffect, useCallback } from "react";
import {
  Package,
  Edit2,
  Save,
  X,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
} from "lucide-react";
import { Getstock, UpdateStock } from "@/service/stockMannagere";

interface StockItem {
  id: string;
  productId: string;
  stockAmount: number;
  productName: string;
}

export default function ProductStockManager() {
  const [stocks, setStocks] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStock, setEditStock] = useState("");
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [searchTerm, setSearchTerm] = useState("");

  // Auto-dismiss message after 5 seconds
  const showMessage = useCallback((type: string, text: string) => {
    setMessage({ type, text });

    setTimeout(() => {
      setMessage({ type: "", text: "" });
    }, 1000);
  }, []);

  useEffect(() => {
    const loadStocksWithProducts = async () => {
      try {
        setLoading(true);
        const sampleData = await Getstock();

        setStocks(sampleData);
        showMessage("success", "Stock data loaded successfully");
      } catch (error) {
        showMessage("error", "Failed to load stock data");
        console.error("Error loading stocks:", error);
      } finally {
        setLoading(false);
      }
    };

    loadStocksWithProducts();
  }, [showMessage]);

  const startEditing = (stockItem: StockItem) => {
    setEditingId(stockItem.id);
    setEditStock(stockItem.stockAmount.toString());
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditStock("");
  };

  const saveStock = async (stockId: string) => {
    const newStock = parseFloat(editStock);

    if (isNaN(newStock) || newStock < 0) {
      showMessage("error", "Please enter a valid stock amount");
      return;
    }

    try {
      setUpdating(true);
      console.log(`Updating stock ${stockId} to ${newStock}`);
      await UpdateStock(stockId, newStock);
      setStocks((prev) =>
        prev.map((stock) =>
          stock.id === stockId ? { ...stock, stockAmount: newStock } : stock,
        ),
      );

      showMessage("success", "Stock updated successfully");
      setEditingId(null);
      setEditStock("");
    } catch (error) {
      showMessage("error", "Failed to update stock");
      console.error("Error updating stock:", error);
    } finally {
      setUpdating(false);
    }
  };

  const filteredStocks = stocks.filter((stock) =>
    stock.productName.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const totalProducts = stocks.length;
  const lowStockProducts = stocks.filter((p) => p.stockAmount <= 20).length;
  const mediumStockProducts = stocks.filter(
    (p) => p.stockAmount > 20 && p.stockAmount <= 50,
  ).length;
  const highStockProducts = stocks.filter((p) => p.stockAmount > 50).length;
  const totalStockValue = stocks.reduce(
    (sum, product) => sum + product.stockAmount,
    0,
  );
  const averageStock = totalProducts > 0 ? totalStockValue / totalProducts : 0;

  const getStockStatus = (stock: number) => {
    if (stock <= 20) return "low";
    if (stock <= 50) return "medium";
    return "high";
  };

  const getStockColor = (status: string) => {
    switch (status) {
      case "low":
        return "text-red-600 bg-red-50";
      case "medium":
        return "text-yellow-600 bg-yellow-50";
      case "high":
        return "text-green-600 bg-green-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8">
      <div className="mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Package className="h-8 w-8 text-green-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">
              Product Stock Management
            </h1>
          </div>

          {/* Search Bar */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Products
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {totalProducts}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <Package className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Low Stock</p>
                <p className="text-2xl font-bold text-red-600">
                  {lowStockProducts}
                </p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Medium Stock
                </p>
                <p className="text-2xl font-bold text-yellow-600">
                  {mediumStockProducts}
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <TrendingDown className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">High Stock</p>
                <p className="text-2xl font-bold text-green-600">
                  {highStockProducts}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Stock</p>
                <p className="text-2xl font-bold text-gray-900">
                  {averageStock.toFixed(1)}
                </p>
                <p className="text-xs text-gray-500">kg</p>
              </div>
              <div className="p-3 bg-gray-100 rounded-full">
                <Package className="h-6 w-6 text-gray-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Messages */}
        {message.text && (
          <div
            className={`mb-6 p-4 rounded-lg flex items-center ${
              message.type === "error"
                ? "bg-red-50 text-red-700"
                : "bg-green-50 text-green-700"
            }`}
          >
            {message.type === "error" ? (
              <AlertCircle className="h-5 w-5 mr-2" />
            ) : (
              <CheckCircle className="h-5 w-5 mr-2" />
            )}
            {message.text}
            <button
              onClick={() => setMessage({ type: "", text: "" })}
              className="ml-auto text-gray-500 hover:text-gray-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredStocks.map((stock) => {
            const stockStatus = getStockStatus(stock.stockAmount);
            const isEditing = editingId === stock.id;

            return (
              <div
                key={stock.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {stock.productName}
                    </h3>
                    <p className="text-sm text-gray-500">
                      ID: {stock.productId}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${getStockColor(stockStatus)}`}
                  >
                    {stockStatus.toUpperCase()}
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">
                      Current Stock:
                    </span>
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={editStock}
                          onChange={(e) => setEditStock(e.target.value)}
                          className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          step="0.1"
                          min="0"
                          disabled={updating}
                        />
                        <span className="text-sm text-gray-600">kg</span>
                      </div>
                    ) : (
                      <span className="text-lg font-bold text-gray-900">
                        {stock.stockAmount.toFixed(1)} kg
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {isEditing ? (
                      <>
                        <button
                          onClick={() => saveStock(stock.id)}
                          disabled={updating}
                          className="flex-1 bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                        >
                          <Save className="h-4 w-4" />
                          {updating ? "Saving..." : "Save"}
                        </button>
                        <button
                          onClick={cancelEditing}
                          disabled={updating}
                          className="flex-1 bg-gray-600 text-white px-3 py-2 rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                        >
                          <X className="h-4 w-4" />
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => startEditing(stock)}
                        className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2 text-sm"
                      >
                        <Edit2 className="h-4 w-4" />
                        Update Stock
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredStocks.length === 0 && !loading && (
          <div className="text-center py-12">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">
              No products found matching your search.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
