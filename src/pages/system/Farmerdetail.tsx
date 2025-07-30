import React, { useState, useEffect } from "react";
import {
  Users,
  MapPin,
  Phone,
  Mail,
  Calendar,
  CreditCard,
  Home,
} from "lucide-react";
import { getAllFarmerDetail } from "@/service/farmerdetail";

interface SupplierType {
  id: string;
  name: string;
  email: string;
  contact_number: string;
  address: string;
  district: string;
  province: string;
  nic: string;
  dob: string;
  is_active: boolean;
  location: {
    latitude: number;
    longitude: number;
  };
  uid: string;
  auth_provider: string;
  created_at: string;
  updated_at: string;
}

const SupplierDetails = () => {
  const [suppliers, setSuppliers] = useState<SupplierType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProvince, setSelectedProvince] = useState("");

  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        const supplierDetails = await getAllFarmerDetail();
        // Map the Firebase data to match our component structure
        const mappedSuppliers = supplierDetails.map((supplier: any) => ({
          id: supplier.id,
          name: supplier.name || "N/A",
          email: supplier.email || "N/A",
          contact_number: supplier.contact_number || "N/A",
          address: supplier.address || "N/A",
          district: supplier.district || "N/A",
          province: supplier.province || "N/A",
          nic: supplier.nic || "N/A",
          dob: supplier.dob || "N/A",
          is_active:
            supplier.is_active !== undefined ? supplier.is_active : true,
          location: supplier.location || { latitude: 0, longitude: 0 },
          uid: supplier.uid || "N/A",
          auth_provider: supplier.auth_provider || "N/A",
          created_at: supplier.created_at || "N/A",
          updated_at: supplier.updated_at || "N/A",
        }));
        setSuppliers(mappedSuppliers);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching suppliers:", error);
        setIsLoading(false);
      }
    };

    fetchSuppliers();
  }, []);

  // Filter suppliers based on search term and province
  const filteredSuppliers = suppliers.filter((supplier) => {
    const matchesSearch =
      supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.nic.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProvince =
      !selectedProvince || supplier.province === selectedProvince;
    return matchesSearch && matchesProvince;
  });

  // Get unique provinces for filter
  const provinces = [
    ...new Set(
      suppliers.map((supplier) => supplier.province).filter((p) => p !== "N/A"),
    ),
  ];

  const formatDate = (dateString: string) => {
    if (dateString === "N/A" || !dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateString; // Return original if parsing fails
    }
  };

  const formatTimestamp = (timestamp: string) => {
    if (timestamp === "N/A" || !timestamp) return "N/A";
    try {
      return new Date(timestamp).toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return timestamp;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-pulse">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          </div>
          <p className="text-gray-600">Loading supplier details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Users className="h-8 w-8 text-green-600" />
          <h1 className="text-3xl font-bold text-gray-900">Supplier Details</h1>
        </div>
        <p className="text-gray-600">
          View all registered suppliers and their information.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Users className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">
                Total Suppliers
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {suppliers.length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">
                Active Suppliers
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {suppliers.filter((f) => f.is_active).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <MapPin className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Provinces</p>
              <p className="text-2xl font-bold text-gray-900">
                {provinces.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label
              htmlFor="search"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Search Suppliers
            </label>
            <input
              id="search"
              type="text"
              placeholder="Search by name, ID, email, or NIC..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>
          <div className="md:w-64">
            <label
              htmlFor="province"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Filter by Province
            </label>
            <select
              id="province"
              value={selectedProvince}
              onChange={(e) => setSelectedProvince(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            >
              <option value="">All Provinces</option>
              {provinces.map((province) => (
                <option key={province} value={province}>
                  {province}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Suppliers Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Registered Suppliers ({filteredSuppliers.length})
          </h2>
          <p className="text-gray-600 mt-1">
            Complete information of all suppliers in the system.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Supplier Info
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact Details
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Personal Info
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Account Info
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredSuppliers.map((supplier) => (
                <tr key={supplier.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="font-semibold text-gray-900">
                        {supplier.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        ID: {supplier.id}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-gray-900">
                        <Mail className="h-4 w-4 text-gray-400 mr-2" />
                        {supplier.email}
                      </div>
                      <div className="flex items-center text-sm text-gray-900">
                        <Phone className="h-4 w-4 text-gray-400 mr-2" />
                        {supplier.contact_number}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-gray-900">
                        <Home className="h-4 w-4 text-gray-400 mr-2" />
                        <div>
                          <div>{supplier.district}</div>
                          <div className="text-xs text-gray-500">
                            {supplier.province}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                        <div className="text-xs">
                          <div>{supplier.address}</div>
                          {supplier.location.latitude !== 0 &&
                            supplier.location.longitude !== 0 && (
                              <div className="text-gray-400">
                                {supplier.location.latitude.toFixed(6)},{" "}
                                {supplier.location.longitude.toFixed(6)}
                              </div>
                            )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-gray-900">
                        <CreditCard className="h-4 w-4 text-gray-400 mr-2" />
                        {supplier.nic}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                        {formatDate(supplier.dob)}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1 text-xs">
                      <div className="text-gray-600">
                        <span className="font-medium">Auth:</span>{" "}
                        {supplier.auth_provider}
                      </div>
                      <div className="text-gray-600">
                        <span className="font-medium">Created:</span>{" "}
                        {formatTimestamp(supplier.created_at)}
                      </div>
                      <div className="text-gray-600">
                        <span className="font-medium">Updated:</span>{" "}
                        {formatTimestamp(supplier.updated_at)}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        supplier.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {supplier.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredSuppliers.length === 0 && (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">
              No suppliers found matching your criteria.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SupplierDetails;
