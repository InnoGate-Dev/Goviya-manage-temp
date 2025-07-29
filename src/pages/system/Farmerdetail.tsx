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

interface FarmerType {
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

const FarmerDetails = () => {
  const [farmers, setFarmers] = useState<FarmerType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProvince, setSelectedProvince] = useState("");

  useEffect(() => {
    const fetchFarmers = async () => {
      try {
        const farmerDetails = await getAllFarmerDetail();
        // Map the Firebase data to match our component structure
        const mappedFarmers = farmerDetails.map((farmer: any) => ({
          id: farmer.id,
          name: farmer.name || "N/A",
          email: farmer.email || "N/A",
          contact_number: farmer.contact_number || "N/A",
          address: farmer.address || "N/A",
          district: farmer.district || "N/A",
          province: farmer.province || "N/A",
          nic: farmer.nic || "N/A",
          dob: farmer.dob || "N/A",
          is_active: farmer.is_active !== undefined ? farmer.is_active : true,
          location: farmer.location || { latitude: 0, longitude: 0 },
          uid: farmer.uid || "N/A",
          auth_provider: farmer.auth_provider || "N/A",
          created_at: farmer.created_at || "N/A",
          updated_at: farmer.updated_at || "N/A",
        }));
        setFarmers(mappedFarmers);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching farmers:", error);
        setIsLoading(false);
      }
    };

    fetchFarmers();
  }, []);

  // Filter farmers based on search term and province
  const filteredFarmers = farmers.filter((farmer) => {
    const matchesSearch =
      farmer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      farmer.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      farmer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      farmer.nic.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProvince =
      !selectedProvince || farmer.province === selectedProvince;
    return matchesSearch && matchesProvince;
  });

  // Get unique provinces for filter
  const provinces = [
    ...new Set(
      farmers.map((farmer) => farmer.province).filter((p) => p !== "N/A"),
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
          <p className="text-gray-600">Loading farmer details...</p>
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
          <h1 className="text-3xl font-bold text-gray-900">Farmer Details</h1>
        </div>
        <p className="text-gray-600">
          View all registered farmers and their information.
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
              <p className="text-sm font-medium text-gray-600">Total Farmers</p>
              <p className="text-2xl font-bold text-gray-900">
                {farmers.length}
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
                Active Farmers
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {farmers.filter((f) => f.is_active).length}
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
              Search Farmers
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

      {/* Farmers Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Registered Farmers ({filteredFarmers.length})
          </h2>
          <p className="text-gray-600 mt-1">
            Complete information of all farmers in the system.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Farmer Info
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
              {filteredFarmers.map((farmer) => (
                <tr key={farmer.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="font-semibold text-gray-900">
                        {farmer.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        ID: {farmer.id}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-gray-900">
                        <Mail className="h-4 w-4 text-gray-400 mr-2" />
                        {farmer.email}
                      </div>
                      <div className="flex items-center text-sm text-gray-900">
                        <Phone className="h-4 w-4 text-gray-400 mr-2" />
                        {farmer.contact_number}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-gray-900">
                        <Home className="h-4 w-4 text-gray-400 mr-2" />
                        <div>
                          <div>{farmer.district}</div>
                          <div className="text-xs text-gray-500">
                            {farmer.province}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                        <div className="text-xs">
                          <div>{farmer.address}</div>
                          {farmer.location.latitude !== 0 &&
                            farmer.location.longitude !== 0 && (
                              <div className="text-gray-400">
                                {farmer.location.latitude.toFixed(6)},{" "}
                                {farmer.location.longitude.toFixed(6)}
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
                        {farmer.nic}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                        {formatDate(farmer.dob)}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1 text-xs">
                      <div className="text-gray-600">
                        <span className="font-medium">Auth:</span>{" "}
                        {farmer.auth_provider}
                      </div>
                      <div className="text-gray-600">
                        <span className="font-medium">Created:</span>{" "}
                        {formatTimestamp(farmer.created_at)}
                      </div>
                      <div className="text-gray-600">
                        <span className="font-medium">Updated:</span>{" "}
                        {formatTimestamp(farmer.updated_at)}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        farmer.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {farmer.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredFarmers.length === 0 && (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">
              No farmers found matching your criteria.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FarmerDetails;
