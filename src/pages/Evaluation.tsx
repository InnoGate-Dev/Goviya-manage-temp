import React, { useState } from "react";
import { ChevronDown, X, Search } from "lucide-react";
import { GetReciveharvest } from "@/service/evaluationService";

export const Evaluation = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const arrivehHarvest = GetReciveharvest();
  console.log("Recieved Harvest:", arrivehHarvest);
  const requests = [
    {
      id: "req1",
      reference: "HR-2023-001",
      product: "Organic Apples",
      quantity: "100 kg",
      farmer: "John Smith",
      requestDate: "2/1/2023",
    },
    {
      id: "req2",
      reference: "HR-2023-002",
      product: "Whole Wheat Flour",
      quantity: "50 kg",
      farmer: "Maria Garcia",
      requestDate: "2/2/2023",
    },
    {
      id: "req3",
      reference: "HR-2023-003",
      product: "Raw Honey",
      quantity: "30 kg",
      farmer: "Ahmed Hassan",
      requestDate: "2/3/2023",
    },
  ];

  const filteredRequests = requests.filter(
    (request) =>
      request.farmer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.reference.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div>
      <div>
        <h1 className="text-3xl font-bold tracking-tight p-6">Evaluation</h1>
        <p className="text-muted-foreground">
          Manage harvest requests that are pending for pickup with allocated
          drivers.
        </p>
      </div>
      {/* Search Bar */}
      <div className="mb-6 relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search by farmer or reference..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Content */}
      {filteredRequests.length === 0 ? (
        <div className="text-center text-gray-500">
          No requests found matching your search criteria.
        </div>
      ) : (
        filteredRequests.map((request) => (
          <div
            key={request.id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-medium text-gray-900">
                  Comparison for Request #{request.id}
                </h2>
                <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                  Pending Arrival
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="grid grid-cols-3 gap-8">
                {/* Left Column - Requested */}
                <div>
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4">
                    Estimated
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-700 font-medium">
                        Reference:
                      </span>
                      <span className="text-gray-900">{request.reference}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-700 font-medium">
                        Product:
                      </span>
                      <span className="text-gray-900">{request.product}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-700 font-medium">
                        Quantity:
                      </span>
                      <span className="text-gray-900">{request.quantity}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-700 font-medium">Farmer:</span>
                      <div className="flex items-center gap-1">
                        <span className="text-gray-900">{request.farmer}</span>
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-700 font-medium">
                        Request Date:
                      </span>
                      <span className="text-gray-900">
                        {request.requestDate}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column - Received */}
                <div>
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4">
                    RECEIVED
                  </h3>
                  <div className="flex flex-col items-center justify-center h-48 text-center">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                      <X className="w-6 h-6 text-gray-400" />
                    </div>
                    <span className="text-gray-500">No stock received yet</span>
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4">
                    DRIVER DETAILS
                  </h3>
                  <div className="flex flex-col items-center justify-center h-48 text-center">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                      <X className="w-6 h-6 text-gray-400" />
                    </div>
                    <span className="text-gray-500">No stock received yet</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};
