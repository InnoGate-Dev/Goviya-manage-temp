import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Wheat,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  Weight,
  Hash,
  MapPin,
  User,
  Phone,
  Mail,
  Coins,
  Search,
  MoreHorizontal,
  Truck,
  CreditCard,
  Plus,
} from "lucide-react";
import { GetAllPickups } from "@/service/updateSystemService";
import { fetchDrivers } from "@/service/driverService";
import { AddToSystem } from "@/service/SaveHarvest";

// Type definitions
interface Product {
  amount: number;
  productName: string;
  price?: number;
  productTotal?: number;
  productDetails?: any;
}

interface PickupLocation {
  type: string;
  isDefault: boolean;
  default_pickup_address?: string;
  latitude?: number;
  longitude?: number;
  accuracy?: number;
}

interface FarmerDetails {
  id: string;
  name: string;
  email: string;
  contact_number: string;
  address: string;
  district: string;
  province: string;
  nic: string;
  location: {
    latitude: number;
    longitude: number;
  };
}

interface Driver {
  id: string;
  name: string;
  email: string;
  phone: string;
  plate_no: string;
  status: string;
  added_at: any;
  added_by: string;
}

interface NotificationData {
  id: string;
  farmer_id: string;
  farmerDetails: FarmerDetails;
  created_at: any;
  isActive: boolean;
  isComplete: boolean;
  notes: string;
  pickup_location: PickupLocation;
  price: number;
  totalPrice?: number;
  products: Product[];
  referenceNumber: string;
  status: string;
  approvedAt?: any;
}

interface PendingPickupItem {
  id: string;
  status: string;
  driverId: string;
  notificationId: string;
  driver: Driver;
  notification: NotificationData;
}

interface ActionItem {
  value: string;
  label: string;
  icon: any;
}

// Helper functions
const formatDate = (timestamp: any): string => {
  if (timestamp?.toDate) {
    return timestamp.toDate().toLocaleDateString();
  }
  return "N/A";
};

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 2,
  }).format(amount);
};

const getPickupLocationDisplay = (pickupLocation: PickupLocation): string => {
  if (pickupLocation.type === "address") {
    return pickupLocation.default_pickup_address || "Custom Address";
  } else if (pickupLocation.type === "coordinates") {
    return `Coordinates: ${pickupLocation.latitude?.toFixed(6)}, ${pickupLocation.longitude?.toFixed(6)}`;
  }
  return "Not specified";
};

const getStatusIcon = (status: string): JSX.Element => {
  const lowerStatus = status.toLowerCase();
  switch (lowerStatus) {
    case "driver allocated":
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    case "pending pickup":
      return <Clock className="h-4 w-4 text-yellow-500" />;
    case "completed":
      return <CheckCircle className="h-4 w-4 text-blue-500" />;
    default:
      return <Clock className="h-4 w-4 text-gray-500" />;
  }
};

const getStatusVariant = (status: string): "default" | "secondary" => {
  const lowerStatus = status.toLowerCase();
  switch (lowerStatus) {
    case "driver allocated":
    case "completed":
      return "default";
    case "pending pickup":
      return "secondary";
    default:
      return "secondary";
  }
};

const generateActionItems = (drivers: Driver[]): ActionItem[] => {
  return drivers.map((driver) => ({
    value: driver.id,
    label: `Assign Driver: ${driver.name} (${driver.plate_no})`,
    icon: User,
  }));
};

// Main component
export const AddHarvestToSystem = () => {
  // State management
  const [pendingPickups, setPendingPickups] = useState<PendingPickupItem[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] =
    useState<PendingPickupItem | null>(null);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<string>("");
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [tableSearchTerm, setTableSearchTerm] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [actualAmounts, setActualAmounts] = useState<Record<string, number>>(
    {},
  );
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);

  // Data fetching
  const loadDrivers = async (): Promise<void> => {
    try {
      const fetchedDrivers = await fetchDrivers();
      setDrivers(fetchedDrivers);
      setActionItems(generateActionItems(fetchedDrivers));
    } catch (error) {
      console.error("Error fetching drivers:", error);
    }
  };

  const loadPendingPickups = async (): Promise<void> => {
    try {
      const data = await GetAllPickups();
      setPendingPickups(data || []);
    } catch (error) {
      console.error("Error fetching pending pickups:", error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        await Promise.all([loadDrivers(), loadPendingPickups()]);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleActionSelect = (
    action: string,
    request: PendingPickupItem,
  ): void => {
    setSelectedAction(action);
    setSelectedRequest(request);
    setIsConfirmationOpen(true);
    setIsActionModalOpen(false);
  };

  const handleAddModalOpen = (request: PendingPickupItem): void => {
    setSelectedRequest(request);
    const initialAmounts = request.notification.products.reduce(
      (acc, product) => ({ ...acc, [product.productName]: product.amount }),
      {} as Record<string, number>,
    );
    setActualAmounts(initialAmounts);
    setIsAddModalOpen(true);
  };

  const handleAmountChange = (productName: string, value: string): void => {
    setActualAmounts((prev) => ({
      ...prev,
      [productName]: parseFloat(value) || 0,
    }));
  };

  const handleAddToSystem = (): void => {
    if (!selectedRequest) return;

    AddToSystem({
      notificationId: selectedRequest.notification.id,
      referenceNumber: selectedRequest.notification.referenceNumber,
      farmer: selectedRequest.notification.farmerDetails?.name,
      products: selectedRequest.notification.products.map((product) => ({
        productName: product.productName,
        estimatedAmount: product.amount,
        actualAmount: actualAmounts[product.productName] || 0,
        price: product.price,
      })),
    });

    setIsAddModalOpen(false);
    setSelectedRequest(null);
    setActualAmounts({});
  };

  // Computed values
  const filteredActions = actionItems.filter((item) =>
    item.label.toLowerCase().includes(searchValue.toLowerCase()),
  );

  const filteredPickups = pendingPickups.filter((pickup) => {
    const searchTerm = tableSearchTerm.toLowerCase();
    const farmerName =
      pickup.notification.farmerDetails?.name?.toLowerCase() || "";
    const referenceNumber =
      pickup.notification.referenceNumber?.toLowerCase() || "";
    const driverName = pickup.driver?.name?.toLowerCase() || "";

    return (
      farmerName.includes(searchTerm) ||
      referenceNumber.includes(searchTerm) ||
      driverName.includes(searchTerm)
    );
  });

  const totalQuantity = filteredPickups.reduce((total, pickup) => {
    return (
      total +
      pickup.notification.products.reduce(
        (sum, product) => sum + product.amount,
        0,
      )
    );
  }, 0);

  const totalValue = filteredPickups.reduce(
    (total, pickup) =>
      total +
      (pickup.notification.totalPrice || pickup.notification.price || 0),
    0,
  );

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading pending pickups...</div>
      </div>
    );
  }

  // Main render
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Add Harvest to the system
        </h1>
        <p className="text-muted-foreground">
          Manage harvest requests that are pending for pickup with allocated
          drivers.
        </p>
      </div>

      <StatsCards
        totalPickups={filteredPickups.length}
        totalQuantity={totalQuantity}
        totalValue={totalValue}
      />

      <HarvestTable
        pickups={filteredPickups}
        onAddClick={handleAddModalOpen}
        searchTerm={tableSearchTerm}
        onSearchChange={setTableSearchTerm}
      />

      <ActionModal
        isOpen={isActionModalOpen}
        onOpenChange={setIsActionModalOpen}
        actions={filteredActions}
        selectedRequest={selectedRequest}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onActionSelect={handleActionSelect}
      />

      <AddToSystemModal
        isOpen={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        selectedRequest={selectedRequest}
        actualAmounts={actualAmounts}
        onAmountChange={handleAmountChange}
        onAddToSystem={handleAddToSystem}
      />
    </div>
  );
};

// Sub-components
const StatsCards = ({
  totalPickups,
  totalQuantity,
  totalValue,
}: {
  totalPickups: number;
  totalQuantity: number;
  totalValue: number;
}) => (
  <div className="grid gap-4 md:grid-cols-3">
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Total Pickups</CardTitle>
        <Truck className="h-4 w-4 text-blue-500" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{totalPickups}</div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Total Quantity</CardTitle>
        <Weight className="h-4 w-4 text-green-500" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {totalQuantity.toLocaleString()} kg
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Total Value</CardTitle>
        <Coins className="h-4 w-4 text-green-500" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{formatCurrency(totalValue)}</div>
      </CardContent>
    </Card>
  </div>
);

const HarvestTable = ({
  pickups,
  onAddClick,
  searchTerm,
  onSearchChange,
}: {
  pickups: PendingPickupItem[];
  onAddClick: (request: PendingPickupItem) => void;
  searchTerm: string;
  onSearchChange: (value: string) => void;
}) => (
  <Card>
    <CardHeader>
      <CardTitle>Add to system</CardTitle>
      <CardDescription>
        Manage harvest requests that are pending for pickup.
      </CardDescription>
      <div className="relative mt-4">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Search by farmer name, reference number, or driver name..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>
    </CardHeader>
    <CardContent>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Reference #</TableHead>
              <TableHead>Farmer Details</TableHead>
              <TableHead>Driver Details</TableHead>
              <TableHead>Products</TableHead>
              <TableHead>Pickup Location</TableHead>
              <TableHead>Total Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pickups.map((pickup) => (
              <TableRow key={pickup.id} className="hover:bg-gray-50">
                <TableCell className="font-mono text-sm">
                  <div className="flex items-center gap-2">
                    <Hash className="h-4 w-4 text-gray-500" />
                    {pickup.notification.referenceNumber}
                  </div>
                </TableCell>
                <FarmerDetailsCell pickup={pickup} />
                <DriverDetailsCell pickup={pickup} />
                <ProductsCell pickup={pickup} />
                <PickupLocationCell pickup={pickup} />
                <TotalAmountCell pickup={pickup} />
                <DateCell pickup={pickup} />
                <StatusCell pickup={pickup} />
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onAddClick(pickup)}
                      className="flex items-center gap-2 bg-black text-white"
                    >
                      <Plus className="h-4 w-4" />
                      Add
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {pickups.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No pending pickups found.
        </div>
      )}
    </CardContent>
  </Card>
);

const FarmerDetailsCell = ({ pickup }: { pickup: PendingPickupItem }) => (
  <TableCell>
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <User className="h-4 w-4 text-gray-500" />
        <span className="font-medium">
          {pickup.notification.farmerDetails?.name || "Unknown Farmer"}
        </span>
      </div>
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Mail className="h-3 w-3" />
        {pickup.notification.farmerDetails?.email || "N/A"}
      </div>
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Phone className="h-3 w-3" />
        {pickup.notification.farmerDetails?.contact_number || "N/A"}
      </div>
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <MapPin className="h-3 w-3" />
        <span className="truncate">
          {pickup.notification.farmerDetails?.address || "N/A"}
        </span>
      </div>
    </div>
  </TableCell>
);

const DriverDetailsCell = ({ pickup }: { pickup: PendingPickupItem }) => (
  <TableCell>
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <Truck className="h-4 w-4 text-blue-500" />
        <span className="font-medium">
          {pickup.driver?.name || "Unknown Driver"}
        </span>
      </div>
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Phone className="h-3 w-3" />
        {pickup.driver?.phone || "N/A"}
      </div>
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <CreditCard className="h-3 w-3" />
        <span className="font-mono">{pickup.driver?.plate_no || "N/A"}</span>
      </div>
    </div>
  </TableCell>
);

const ProductsCell = ({ pickup }: { pickup: PendingPickupItem }) => (
  <TableCell>
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Wheat className="h-4 w-4 text-green-600" />
        <span className="font-medium">
          {pickup.notification.products.length} item
          {pickup.notification.products.length > 1 ? "s" : ""}
        </span>
      </div>
      <div className="space-y-1">
        {pickup.notification.products.map((product, index) => (
          <div key={index} className="text-sm text-gray-600">
            {product.productName}: {product.amount.toLocaleString()} kg
            {product.price && (
              <span className="ml-2 text-green-600">
                @ {formatCurrency(product.price)}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  </TableCell>
);

const PickupLocationCell = ({ pickup }: { pickup: PendingPickupItem }) => (
  <TableCell>
    <div className="flex items-center gap-2">
      <MapPin className="h-4 w-4 text-blue-600" />
      <span className="text-sm truncate">
        {getPickupLocationDisplay(pickup.notification.pickup_location)}
      </span>
    </div>
  </TableCell>
);

const TotalAmountCell = ({ pickup }: { pickup: PendingPickupItem }) => (
  <TableCell className="font-medium text-green-600">
    {formatCurrency(
      pickup.notification.totalPrice || pickup.notification.price || 0,
    )}
  </TableCell>
);

const DateCell = ({ pickup }: { pickup: PendingPickupItem }) => (
  <TableCell>
    <div className="flex items-center gap-2">
      <Calendar className="h-4 w-4 text-blue-600" />
      {formatDate(pickup.notification.created_at)}
    </div>
  </TableCell>
);

const StatusCell = ({ pickup }: { pickup: PendingPickupItem }) => (
  <TableCell>
    <div className="flex items-center gap-2">
      {getStatusIcon(pickup.status)}
      <Badge variant={getStatusVariant(pickup.status)}>{pickup.status}</Badge>
    </div>
  </TableCell>
);

const ActionModal = ({
  isOpen,
  onOpenChange,
  actions,
  selectedRequest,
  searchValue,
  onSearchChange,
  onActionSelect,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  actions: ActionItem[];
  selectedRequest: PendingPickupItem | null;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onActionSelect: (action: string, request: PendingPickupItem) => void;
}) => (
  <Dialog open={isOpen} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Manage Pickup</DialogTitle>
        <DialogDescription>
          Need to change the Driver Allocation{" "}
          <span className="font-mono">
            {selectedRequest?.notification.referenceNumber}
          </span>
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search actions..."
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="max-h-60 overflow-y-auto">
          {actions.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              No actions found.
            </div>
          ) : (
            <div className="space-y-2">
              {actions.map((action) => (
                <Button
                  key={action.value}
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() =>
                    selectedRequest &&
                    onActionSelect(action.value, selectedRequest)
                  }
                >
                  {action.label}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="flex justify-end mt-4">
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
      </div>
    </DialogContent>
  </Dialog>
);

const AddToSystemModal = ({
  isOpen,
  onOpenChange,
  selectedRequest,
  actualAmounts,
  onAmountChange,
  onAddToSystem,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedRequest: PendingPickupItem | null;
  actualAmounts: Record<string, number>;
  onAmountChange: (productName: string, value: string) => void;
  onAddToSystem: () => void;
}) => (
  <Dialog open={isOpen} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>Add Harvest to System</DialogTitle>
        <DialogDescription>
          Enter the actual amounts for pickup{" "}
          <span className="font-mono">
            {selectedRequest?.notification.referenceNumber}
          </span>
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4">
        <div className="space-y-2">
          <h3 className="font-semibold">Notification Details</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="font-medium">Farmer: </span>
              {selectedRequest?.notification.farmerDetails?.name || "N/A"}
            </div>
            <div>
              <span className="font-medium">Reference: </span>
              {selectedRequest?.notification.referenceNumber}
            </div>
            <div>
              <span className="font-medium">Driver: </span>
              {selectedRequest?.driver?.name || "N/A"}
            </div>
            <div>
              <span className="font-medium">Date: </span>
              {selectedRequest &&
                formatDate(selectedRequest.notification.created_at)}
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <h3 className="font-semibold">Product Amounts</h3>
          {selectedRequest?.notification.products.map((product, index) => (
            <div key={index} className="space-y-2">
              <Label htmlFor={`amount-${index}`}>
                {product.productName} (Expected Amount:{" "}
                {product.amount.toLocaleString()} kg)
              </Label>
              <Input
                id={`amount-${index}`}
                type="number"
                min="0"
                step="0.01"
                value={actualAmounts[product.productName] || ""}
                onChange={(e) =>
                  onAmountChange(product.productName, e.target.value)
                }
                placeholder="Enter actual amount in kg"
              />
            </div>
          ))}
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button onClick={onAddToSystem}>Add to System</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);
