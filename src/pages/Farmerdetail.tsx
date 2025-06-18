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

// Farmer type definition based on your struct
interface FarmerType {
  farmer_id: string;
  farmer_name: string;
  farmer_email: string;
  farmer_phone: string;
  farmer_address: string;
  farmer_city: string;
  farmer_province: string;
  nic: string;
  date_of_birth: string;
  isactive: boolean;
  pickuplocation: string;
}

const FarmerDetails = () => {
  const [farmers, setFarmers] = useState<FarmerType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProvince, setSelectedProvince] = useState("");

  // Mock data - replace with your actual API call
  useEffect(() => {
    const fetchFarmers = async () => {
      try {
        // Simulate API call
        setTimeout(() => {
          const mockFarmers: FarmerType[] = [
            {
              farmer_id: "F001",
              farmer_name: "Kasun Perera",
              farmer_email: "kasun.perera@email.com",
              farmer_phone: "+94712345678",
              farmer_address: "123 Main Street, Kandy",
              farmer_city: "Kandy",
              farmer_province: "Central Province",
              nic: "199012345678",
              date_of_birth: "1990-05-15",
              isactive: true,
              pickuplocation: "Kandy Market",
            },
            {
              farmer_id: "F002",
              farmer_name: "Nimal Silva",
              farmer_email: "nimal.silva@email.com",
              farmer_phone: "+94723456789",
              farmer_address: "456 Farm Road, Galle",
              farmer_city: "Galle",
              farmer_province: "Southern Province",
              nic: "198505123456",
              date_of_birth: "1985-10-20",
              isactive: true,
              pickuplocation: "Galle Central",
            },
            {
              farmer_id: "F003",
              farmer_name: "Sunil Fernando",
              farmer_email: "sunil.fernando@email.com",
              farmer_phone: "+94734567890",
              farmer_address: "789 Village Lane, Anuradhapura",
              farmer_city: "Anuradhapura",
              farmer_province: "North Central Province",
              nic: "197801234567",
              date_of_birth: "1978-12-03",
              isactive: false,
              pickuplocation: "Anuradhapura Junction",
            },
          ];
          setFarmers(mockFarmers);
          setIsLoading(false);
        }, 1000);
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
      farmer.farmer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      farmer.farmer_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      farmer.farmer_email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProvince =
      !selectedProvince || farmer.farmer_province === selectedProvince;
    return matchesSearch && matchesProvince;
  });

  // Get unique provinces for filter
  const provinces = [
    ...new Set(farmers.map((farmer) => farmer.farmer_province)),
  ];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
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
    <div className="mx-auto">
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
                {farmers.filter((f) => f.isactive).length}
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
              placeholder="Search by name, ID, or email..."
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
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredFarmers.map((farmer) => (
                <tr key={farmer.farmer_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="font-semibold text-gray-900">
                        {farmer.farmer_name}
                      </div>
                      <div className="text-sm text-gray-500">
                        ID: {farmer.farmer_id}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-gray-900">
                        <Mail className="h-4 w-4 text-gray-400 mr-2" />
                        {farmer.farmer_email}
                      </div>
                      <div className="flex items-center text-sm text-gray-900">
                        <Phone className="h-4 w-4 text-gray-400 mr-2" />
                        {farmer.farmer_phone}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-gray-900">
                        <Home className="h-4 w-4 text-gray-400 mr-2" />
                        <div>
                          <div>{farmer.farmer_city}</div>
                          <div className="text-xs text-gray-500">
                            {farmer.farmer_province}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                        {farmer.pickuplocation}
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
                        {formatDate(farmer.date_of_birth)}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        farmer.isactive
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {farmer.isactive ? "Active" : "Inactive"}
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
