import React, { useState, useEffect } from "react";
import { ChevronDown, X, Search, Check } from "lucide-react";
import { GetReciveharvest } from "@/service/evaluationService";
import { NOTIMP } from "dns/promises";

interface Product {
  productName?: string;
  actualAmount?: number;
  estimatedAmount?: number;
  price?: number;
  productTotal?: number;
}

interface Driver {
  name?: string;
  email?: string;
  phone?: string;
  plate_no?: string;
}

interface FarmerDetails {
  name?: string;
  address?: string;
  contact_number?: string;
}

interface Notification {
  created_at?: { seconds?: number };
  farmerDetails?: FarmerDetails;
  pickup_location?: {
    default_pickup_address?: string;
  };
  notes?: string;
  totalPrice?: number;
  status?: string;
}

interface Harvest {
  id?: string;
  referenceNumber?: string;
  products?: Product[];
  farmer?: string;
  notification?: Notification;
  driver?: Driver;
  status?: string;
}

export const Evaluation = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [receivedHarvests, setReceivedHarvests] = useState<Harvest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHarvestData = async () => {
      try {
        const data = await GetReciveharvest();
        if (Array.isArray(data)) {
          setReceivedHarvests(data);
        } else if (data) {
          setReceivedHarvests([data]);
        } else {
          setReceivedHarvests([]);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load harvest data",
        );
        console.error("Error fetching harvest data:", err);
        setReceivedHarvests([]);
      } finally {
        setLoading(false);
      }
    };

    fetchHarvestData();
  }, []);

  const safeToLocaleString = (value?: number) => {
    return value?.toLocaleString() ?? "0";
  };

  const transformHarvestData = (harvest: Harvest) => {
    return {
      id: harvest.id ?? "N/A",
      reference: harvest.referenceNumber ?? "N/A",
      product:
        harvest.products
          ?.map((p) => p?.productName)
          .filter(Boolean)
          .join(", ") || "N/A",
      quantity:
        harvest.products
          ?.map((p) => `${p?.estimatedAmount ?? 0} kg`)
          .filter(Boolean)
          .join(", ") || "N/A",
      farmer: harvest.farmer ?? "Unknown",
      requestDate: harvest.notification?.created_at?.seconds
        ? new Date(
            harvest.notification.created_at.seconds * 1000,
          ).toLocaleDateString()
        : "N/A",
      farmerDetails: harvest.notification?.farmerDetails,
      driver: harvest.driver,
      products: harvest.products ?? [],
      totalPrice: harvest.notification?.totalPrice ?? 0,
      pickupLocation:
        harvest.notification?.pickup_location?.default_pickup_address ?? "N/A",
      status: harvest.notification.status ?? "unknown",
    };
  };

  const requests = receivedHarvests.map(transformHarvestData);

  const filteredRequests = requests.filter((request) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      request.farmer.toLowerCase().includes(searchLower) ||
      request.reference.toLowerCase().includes(searchLower)
    );
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 rounded-lg border border-red-200 text-red-600">
        <h3 className="font-medium">Error loading data</h3>
        <p>{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-2 px-4 py-2 bg-red-100 hover:bg-red-200 rounded text-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Harvest Evaluation
        </h1>
        <p className="text-gray-600">
          Manage harvest requests that are pending for pickup with allocated
          drivers.
        </p>
      </div>

      <div className="mb-6 relative">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by farmer or reference..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {filteredRequests.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
          {requests.length === 0
            ? "No harvest requests available"
            : "No requests match your search criteria"}
        </div>
      ) : (
        filteredRequests.map((request) => (
          <div
            key={request.id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h2 className="text-lg font-semibold text-gray-800">
                  Request #{request.reference}
                </h2>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                    request.status === "paid"
                      ? "bg-green-100 text-green-800"
                      : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {request.status === "paid" ? "Completed" : "Pending"}
                </span>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Estimated Section */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                    Estimated
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">
                        Reference:
                      </span>
                      <span className="text-gray-900">{request.reference}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">
                        Product(s):
                      </span>
                      <span className="text-gray-900">{request.product}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">
                        Quantity:
                      </span>
                      <span className="text-gray-900">{request.quantity}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Farmer:</span>
                      <div className="flex items-center gap-1">
                        <span className="text-gray-900">{request.farmer}</span>
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">
                        Request Date:
                      </span>
                      <span className="text-gray-900">
                        {request.requestDate}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">
                        Pickup Location:
                      </span>
                      <span className="text-gray-900">
                        {request.pickupLocation}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">
                        Paid Total Value:
                      </span>
                      <span className="text-gray-900 font-medium">
                        LKR {safeToLocaleString(request.totalPrice)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Received Section */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                    Received
                  </h3>
                  {request.products.length > 0 ? (
                    <div className="space-y-4">
                      {request.products.map((product, index) => (
                        <div key={index} className="bg-gray-50 p-3 rounded-lg">
                          <div className="flex justify-between mb-1">
                            <span className="text-gray-600">Product:</span>
                            <span className="text-gray-900 font-medium">
                              {product.productName ?? "N/A"}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Quantity:</span>
                            <span>{product.actualAmount ?? 0} kg</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Unit Price:</span>
                            <span>LKR {safeToLocaleString(product.price)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Actual Price:</span>
                            <span>
                              LKR{" "}
                              {safeToLocaleString(
                                product.actualAmount * product.price,
                              )}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full py-8 text-center bg-gray-50 rounded-lg">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                        <X className="w-6 h-6 text-gray-400" />
                      </div>
                      <span className="text-gray-500">
                        No products received
                      </span>
                    </div>
                  )}
                </div>

                {/* Driver Section */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                    Driver Details
                  </h3>
                  {request.driver ? (
                    <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Name:</span>
                        <span className="text-gray-900">
                          {request.driver.name ?? "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Email:</span>
                        <span>{request.driver.email ?? "N/A"}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Phone:</span>
                        <span>{request.driver.phone ?? "N/A"}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Vehicle Plate:</span>
                        <span>{request.driver.plate_no ?? "N/A"}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Assigned Date:</span>
                        <span>
                          {request.driver.added_at
                            ? new Date(
                                request.driver.added_at,
                              ).toLocaleDateString()
                            : "N/A"}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full py-8 text-center bg-gray-50 rounded-lg">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                        <X className="w-6 h-6 text-gray-400" />
                      </div>
                      <span className="text-gray-500">No driver assigned</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};
