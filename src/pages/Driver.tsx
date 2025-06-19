import React, { useState, createContext, useEffect } from "react";
import { UserPlus, MoreHorizontal, Edit, Trash2, Key } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
//import { FetchDrivers, CreateDriver } from "@/util/driverManUtil";

// Driver type definition
interface DriverType {
  name: string;
  username: string;
  password: string;
  phone: string;
  plate_no: string;
  id?: string;
  added_by?: string;
  added_at?: Date;
}

// Auth context
interface AuthContextType {
  currentUser: {
    id: string;
    name: string;
    username: string;
    role: "admin" | "supervisor";
  } | null;
}

const AuthContext = createContext<AuthContextType>({ currentUser: null });

const DriverManagement = () => {
  const { currentUser } = useAuth();
  const effectiveCurrentUser = currentUser;
  const [drivers, setDrivers] = useState<DriverType[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [newDriver, setNewDriver] = useState({
    name: "",
    username: "",
    password: "",
    phone: "",
    plate_no: "",
  });

  const [editDriver, setEditDriver] = useState<DriverType | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState<string | null>(null);
  const [driverToDelete, setDriverToDelete] = useState<string | null>(null);
  const [driverToChangePassword, setDriverToChangePassword] =
    useState<DriverType | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);

  useEffect(() => {
    const fetchDrivers = async () => {
      try {
        // const fetchedDrivers = await FetchDrivers();
        // console.log(fetchedDrivers);
        // setDrivers(fetchedDrivers);
      } catch (error) {
        console.error("Error fetching drivers:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDrivers();
  }, []);

  const handleAddDriver = () => {
    if (
      !newDriver.name ||
      !newDriver.username ||
      !newDriver.password ||
      !newDriver.phone ||
      !newDriver.plate_no
    ) {
      return;
    }

    const driver: DriverType = {
      ...newDriver,
      added_by: effectiveCurrentUser?.id,
      added_at: new Date(),
    };

    const driverDataForApi: DriverType = {
      ...driver,
    };

    // CreateDriver(driverDataForApi);
    setDrivers([...drivers, driver]);
    setNewDriver({
      name: "",
      username: "",
      password: "",
      phone: "",
      plate_no: "",
    });
    setIsDialogOpen(false);
  };

  const handleEditDriver = (driver: DriverType) => {
    // Don't include password in edit form
    const { password, ...driverWithoutPassword } = driver;
    setEditDriver({ ...driverWithoutPassword, password: "" } as DriverType);
    setIsEditDialogOpen(true);
  };

  const handleChangePassword = (driver: DriverType) => {
    setDriverToChangePassword(driver);
    setNewPassword("");
    setConfirmPassword("");
    setIsPasswordDialogOpen(true);
  };

  const handleSavePassword = () => {
    if (!driverToChangePassword || !newPassword || !confirmPassword) return;

    if (newPassword !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    setDrivers(
      drivers.map((driver) =>
        driver.id === driverToChangePassword.id
          ? { ...driver, password: newPassword }
          : driver,
      ),
    );

    setIsPasswordDialogOpen(false);
    setDriverToChangePassword(null);
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleSaveChanges = () => {
    if (!editDriver) return;

    setConfirmAction(() => () => {
      setDrivers(
        drivers.map((driver) =>
          driver.id === editDriver.id ? editDriver : driver,
        ),
      );
      setIsEditDialogOpen(false);
      setIsConfirmDialogOpen(false);
      setEditDriver(null);
    });
    setIsConfirmDialogOpen(true);
  };

  const handleDeleteDriver = (driverId: string) => {
    setDriverToDelete(driverId);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteDriver = () => {
    if (driverToDelete) {
      setDrivers(drivers.filter((driver) => driver.id !== driverToDelete));
      setIsDeleteDialogOpen(false);
      setDriverToDelete(null);
    }
  };

  const userRole = sessionStorage.getItem("user-role");
  const toggleDriverStatus = (driverId: string) => {
    setDrivers(
      drivers.map((driver) =>
        driver.id === driverId
          ? {
              ...driver,
              status: driver.status === "active" ? "inactive" : "active",
            }
          : driver,
      ),
    );
    setActionMenuOpen(null);
  };
  if (userRole !== "admin" && userRole !== "supervisor") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-md p-6 max-w-md w-full">
          <div className="text-center">
            <div className="text-red-500 text-5xl mb-4">🚫</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Access Denied
            </h3>
            <p className="text-gray-600">
              You don't have permission to access driver management.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <AuthContext.Provider value={{ currentUser: effectiveCurrentUser }}>
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Driver Management
          </h1>
          <p className="text-gray-600 mt-1 p-2">
            Manage drivers and their information in the system.
          </p>
        </div>

        <button
          onClick={() => setIsDialogOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <UserPlus className="h-4 w-4" />
          Add Driver
        </button>
      </div>

      {/* Drivers Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            System Drivers
          </h2>
          <p className="text-gray-600 mt-1">
            All registered drivers in the system.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Username
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Phone
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Plate No
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Added At
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {drivers.map((driver) => (
                <tr key={driver.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">
                      {driver.name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                    {driver.username}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                    {driver.phone}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                      {driver.plate_no}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-900 text-sm">
                    {driver.added_at
                      ? new Date(driver.added_at).toLocaleDateString()
                      : "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditDriver(driver)}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                        title="Edit driver"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleChangePassword(driver)}
                        className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50 transition-colors"
                        title="Change password"
                      >
                        <Key className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteDriver(driver.id!)}
                        className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                        title="Delete driver"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Driver Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Add New Driver
              </h3>
              <p className="text-gray-600 mt-1">Create a new driver account.</p>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Name
                </label>
                <input
                  id="name"
                  type="text"
                  value={newDriver.name}
                  onChange={(e) =>
                    setNewDriver({ ...newDriver, name: e.target.value })
                  }
                  placeholder="Enter name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="username"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  value={newDriver.username}
                  onChange={(e) =>
                    setNewDriver({ ...newDriver, username: e.target.value })
                  }
                  placeholder="Enter username"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={newDriver.password}
                  onChange={(e) =>
                    setNewDriver({ ...newDriver, password: e.target.value })
                  }
                  placeholder="Enter password"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="text"
                  value={newDriver.phone}
                  onChange={(e) =>
                    setNewDriver({
                      ...newDriver,
                      phone: e.target.value,
                    })
                  }
                  placeholder="Enter phone number"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="plate_no"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Plate Number
                </label>
                <input
                  id="plate_no"
                  type="text"
                  value={newDriver.plate_no}
                  onChange={(e) =>
                    setNewDriver({
                      ...newDriver,
                      plate_no: e.target.value,
                    })
                  }
                  placeholder="Enter plate number"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setIsDialogOpen(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddDriver}
                disabled={
                  !newDriver.name ||
                  !newDriver.username ||
                  !newDriver.password ||
                  !newDriver.phone ||
                  !newDriver.plate_no
                }
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-md transition-colors"
              >
                Add Driver
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Driver Dialog */}
      {isEditDialogOpen && editDriver && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Edit Driver
              </h3>
              <p className="text-gray-600 mt-1">Update driver information.</p>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="edit-name"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Full Name
                </label>
                <input
                  id="edit-name"
                  type="text"
                  value={editDriver.name}
                  onChange={(e) =>
                    setEditDriver({ ...editDriver, name: e.target.value })
                  }
                  placeholder="Enter full name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-username"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Username
                </label>
                <input
                  id="edit-username"
                  type="text"
                  value={editDriver.username}
                  onChange={(e) =>
                    setEditDriver({ ...editDriver, username: e.target.value })
                  }
                  placeholder="Enter username"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-password"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Password
                </label>
                <input
                  id="edit-password"
                  type="password"
                  value={editDriver.password}
                  onChange={(e) =>
                    setEditDriver({ ...editDriver, password: e.target.value })
                  }
                  placeholder="Leave blank to keep current password"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Leave blank to keep current password, or use the password
                  change button for dedicated password updates
                </p>
              </div>

              <div>
                <label
                  htmlFor="edit-phone"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Phone Number
                </label>
                <input
                  id="edit-phone"
                  type="text"
                  value={editDriver.phone}
                  onChange={(e) =>
                    setEditDriver({
                      ...editDriver,
                      phone: e.target.value,
                    })
                  }
                  placeholder="Enter phone number"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-plate_no"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Plate Number
                </label>
                <input
                  id="edit-plate_no"
                  type="text"
                  value={editDriver.plate_no}
                  onChange={(e) =>
                    setEditDriver({
                      ...editDriver,
                      plate_no: e.target.value,
                    })
                  }
                  placeholder="Enter plate number"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => {
                  setIsEditDialogOpen(false);
                  setEditDriver(null);
                }}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveChanges}
                disabled={
                  !editDriver.name ||
                  !editDriver.username ||
                  !editDriver.phone ||
                  !editDriver.plate_no
                }
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-md transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Password Change Dialog */}
      {isPasswordDialogOpen && driverToChangePassword && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Change Password
              </h3>
              <p className="text-gray-600 mt-1">
                Change password for {driverToChangePassword.name}
              </p>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="new-password"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  New Password
                </label>
                <input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Confirm New Password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {newPassword &&
                confirmPassword &&
                newPassword !== confirmPassword && (
                  <p className="text-red-500 text-sm">Passwords do not match</p>
                )}
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => {
                  setIsPasswordDialogOpen(false);
                  setDriverToChangePassword(null);
                  setNewPassword("");
                  setConfirmPassword("");
                }}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSavePassword}
                disabled={
                  !newPassword ||
                  !confirmPassword ||
                  newPassword !== confirmPassword
                }
                className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-md transition-colors"
              >
                Change Password
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog for Save Changes */}
      {isConfirmDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Confirm Changes
              </h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to save these changes to the driver?
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setIsConfirmDialogOpen(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => confirmAction && confirmAction()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {isDeleteDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Confirm Delete
              </h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete this driver? This action cannot
                be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setIsDeleteDialogOpen(false);
                    setDriverToDelete(null);
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDeleteDriver}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Click outside to close menu */}
      {actionMenuOpen && (
        <div
          className="fixed inset-0 z-5"
          onClick={() => setActionMenuOpen(null)}
        />
      )}
    </AuthContext.Provider>
  );
};

export default DriverManagement;
