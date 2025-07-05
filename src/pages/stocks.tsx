import React, { useState, useEffect } from "react";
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

// Mock Firebase functions - replace with actual Firebase imports
const mockFirebase = {
  // Replace with: import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
  // Replace with: import { db } from './firebase-config';

  async getProducts() {
    // Mock data - replace with actual Firebase query
    return [
      { id: "1", name: "Rice", stock: 150.5 },
      { id: "2", name: "Wheat Flour", stock: 75.2 },
      { id: "3", name: "Sugar", stock: 200.0 },
      { id: "4", name: "Lentils", stock: 85.7 },
      { id: "5", name: "Cooking Oil", stock: 45.3 },
      { id: "6", name: "Salt", stock: 120.0 },
      { id: "7", name: "Black Pepper", stock: 12.5 },
      { id: "8", name: "Tomatoes", stock: 8.2 },
      { id: "9", name: "Onions", stock: 95.0 },
      { id: "10", name: "Potatoes", stock: 180.5 },
    ];
  },

  async updateProductStock(productId, newStock) {
    // Mock update - replace with actual Firebase update
    console.log(`Updating product ${productId} stock to ${newStock} kg`);
    return new Promise((resolve) => setTimeout(resolve, 500));
  },
};

export default function ProductStockManager() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editStock, setEditStock] = useState("");
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch products from Firebase
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const productsData = await mockFirebase.getProducts();
      // For real Firebase, use:
      // const querySnapshot = await getDocs(collection(db, 'products'));
      // const productsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      setProducts(productsData);
    } catch (error) {
      setMessage({ type: "error", text: "Failed to load products" });
    } finally {
      setLoading(false);
    }
  };

  const startEditing = (product) => {
    setEditingId(product.id);
    setEditStock(product.stock.toString());
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditStock("");
  };

  const saveStock = async (productId) => {
    const newStock = parseFloat(editStock);

    if (isNaN(newStock) || newStock < 0) {
      setMessage({ type: "error", text: "Please enter a valid stock amount" });
      return;
    }

    try {
      setUpdating(true);

      // Update in Firebase
      await mockFirebase.updateProductStock(productId, newStock);
      // For real Firebase, use:
      // await updateDoc(doc(db, 'products', productId), { stock: newStock });

      // Update local state
      setProducts((prev) =>
        prev.map((product) =>
          product.id === productId ? { ...product, stock: newStock } : product,
        ),
      );

      setMessage({ type: "success", text: "Stock updated successfully" });
      setEditingId(null);
      setEditStock("");
    } catch (error) {
      setMessage({ type: "error", text: "Failed to update stock" });
    } finally {
      setUpdating(false);
    }
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const totalProducts = products.length;
  const lowStockProducts = products.filter((p) => p.stock <= 20).length;
  const mediumStockProducts = products.filter(
    (p) => p.stock > 20 && p.stock <= 50,
  ).length;
  const highStockProducts = products.filter((p) => p.stock > 50).length;
  const totalStockValue = products.reduce(
    (sum, product) => sum + product.stock,
    0,
  );
  const averageStock = totalProducts > 0 ? totalStockValue / totalProducts : 0;

  const getStockStatus = (stock) => {
    if (stock <= 20) return "low";
    if (stock <= 50) return "medium";
    return "high";
  };

  const getStockColor = (status) => {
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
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
          {filteredProducts.map((product) => {
            const stockStatus = getStockStatus(product.stock);
            const isEditing = editingId === product.id;

            return (
              <div
                key={product.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {product.name}
                    </h3>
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
                        {product.stock.toFixed(1)} kg
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {isEditing ? (
                      <>
                        <button
                          onClick={() => saveStock(product.id)}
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
                        onClick={() => startEditing(product)}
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

        {filteredProducts.length === 0 && (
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
