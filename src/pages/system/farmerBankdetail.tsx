import React, { useState, useEffect } from "react";
import { Users, Phone, Mail, CreditCard, Building2 } from "lucide-react";
import { getBankDetails } from "@/service/bankservice";
import { getfarmerdeatailbyId } from "@/service/farmerdetail";
import { set } from "react-hook-form";

interface BankDetailsType {
  id: string;
  accountHolder: string;
  bankAccountNumber: string;
  bankBranch: string;
  bankName: string;
  farmer_id: string;
}

interface FarmerDetailsType {
  name: string;
  email: string;
  phone: string;
}

const FarmerBankDetails = () => {
  const [bankDetails, setBankDetails] = useState<BankDetailsType[]>([]);
  const [farmerDetails, setFarmerDetails] = useState<FarmerDetailsType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBankDetails = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const details = await getBankDetails();
        // const farmerdetail = await getfarmerdeatailbyId(details.farmer_id);
        // console.log(farmerdetail);
        // console.log(details);
        const bankdetailArray = Array.isArray(details) ? details : [];
        setBankDetails(details as BankDetailsType[]);
        const bankdetailmap = {};
        for (const detail of bankdetailArray) {
          if (detail.farmer_id) {
            try {
              const farmerdetail = await getfarmerdeatailbyId(detail.farmer_id);
              bankdetailmap[detail.farmer_id] = farmerdetail;
            } catch (error) {
              console.error("Error fetching farmer details:", error);
            }
          }
        }
        setFarmerDetails(bankdetailmap);
      } catch (error) {
        console.error("Error fetching bank details:", error);
        setError("Failed to load bank details. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchBankDetails();
  }, []);

  // Filter bank details based on search term
  const filteredBankDetails = bankDetails.filter((detail) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      detail.accountHolder?.toLowerCase().includes(searchLower) ||
      detail.bankAccountNumber?.toLowerCase().includes(searchLower) ||
      detail.bankName?.toLowerCase().includes(searchLower) ||
      detail.bankBranch?.toLowerCase().includes(searchLower) ||
      detail.farmer_id?.toLowerCase().includes(searchLower)
    );
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-pulse">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          </div>
          <p className="text-gray-600">Loading bank details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <Users className="h-12 w-12 mx-auto mb-4" />
          </div>
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
          >
            Try Again
          </button>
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
          <h1 className="text-3xl font-bold text-gray-900">
            Farmer Bank Details
          </h1>
        </div>
        <p className="text-gray-600">
          View all farmer banking information from Firebase.
        </p>
      </div>

      {/* Search Filter */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label
              htmlFor="search"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Search Bank Details
            </label>
            <input
              id="search"
              type="text"
              placeholder="Search by account holder, account number, bank name, branch, or farmer ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>
        </div>
      </div>

      {/* Bank Details Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Bank Details ({filteredBankDetails.length})
          </h2>
          <p className="text-gray-600 mt-1">
            Banking information for all farmers.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Account Holder
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Account Number
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bank Details
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Farmer ID
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredBankDetails.map((detail) => (
                <tr key={detail.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Mail className="h-5 w-5 text-gray-400 mr-3" />
                      <div>
                        <div className="font-semibold text-gray-900">
                          {detail.accountHolder || "N/A"}
                        </div>
                        <div className="text-sm text-gray-500">
                          Record ID: {detail.id}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <CreditCard className="h-5 w-5 text-gray-400 mr-3" />
                      <div className="font-mono text-sm text-gray-900">
                        {detail.bankAccountNumber || "N/A"}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <Building2 className="h-5 w-5 text-gray-400 mr-3" />
                      <div>
                        <div className="font-semibold text-gray-900">
                          {detail.bankName || "N/A"}
                        </div>
                        <div className="text-sm text-gray-500">
                          {detail.bankBranch || "N/A"} Branch
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Phone className="h-5 w-5 text-gray-400 mr-3" />
                      <div className="font-mono text-sm text-gray-600">
                        {detail.farmer_id || "N/A"}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredBankDetails.length === 0 && (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">
              No bank details found matching your search criteria.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FarmerBankDetails;
