import React, { useState, createContext, useEffect } from "react";
import {
  Package,
  Edit,
  Trash2,
  DollarSign,
  ReceiptIndianRupee,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  getAllProducts,
  createProducts,
  updateProducts,
  deleteProducts,
} from "@/service/productService";

// Product type definition
interface ProductType {
  name: string;
  price: number;
  addedby: string;
  id?: string;
}

// Auth context
interface AuthContextType {
  currentUser: UserType | null;
}

interface UserType {
  name: string;
  username: string;
  role: "admin" | "supervisor";
  id?: string;
}

const AuthContext = createContext<AuthContextType>({ currentUser: null });

const parseProductPrice = (product: any): ProductType => ({
  ...product,
  price:
    typeof product.price === "string"
      ? parseFloat(product.price)
      : product.price,
});

const ProductManagement = () => {
  const { currentUser } = useAuth();
  const effectiveCurrentUser = currentUser;
  const [products, setProducts] = useState<ProductType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [newProduct, setNewProduct] = useState({
    name: "",
    price: 0,
  });

  const [editProduct, setEditProduct] = useState<ProductType | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<ProductType | null>(
    null,
  );
  const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const fetchedProducts = await getAllProducts();
        const parsedProducts = fetchedProducts.map(parseProductPrice);
        setProducts(parsedProducts);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleAddProduct = async () => {
    if (!newProduct.name || newProduct.price <= 0) {
      return;
    }

    setIsCreating(true);
    try {
      const productData = {
        name: newProduct.name,
        price: newProduct.price.toString(),
        addedBy: sessionStorage.getItem("admin-user-id") || "unknown",
      };

      const newProductId = await createProducts(productData);

      const createdProduct: ProductType = {
        ...newProduct,
        addedby: effectiveCurrentUser?.id || "unknown",
        id: newProductId,
      };

      setProducts([...products, createdProduct]);
      setNewProduct({
        name: "",
        price: 0,
      });
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error creating product:", error);
      alert("Failed to create product. Please try again.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleEditProduct = (product: ProductType) => {
    setEditProduct({ ...product });
    setIsEditDialogOpen(true);
  };

  const handleSaveChanges = () => {
    if (!editProduct || !editProduct.id) return;

    setConfirmAction(() => async () => {
      setIsUpdating(true);
      try {
        // Update in Firebase
        await updateProducts(editProduct.id!, {
          name: editProduct.name,
          price: editProduct.price.toString(),
        });

        // Update local state
        setProducts(
          products.map((product) =>
            product.id === editProduct.id ? editProduct : product,
          ),
        );

        setIsEditDialogOpen(false);
        setIsConfirmDialogOpen(false);
        setEditProduct(null);
      } catch (error) {
        console.error("Error updating product:", error);
        alert("Failed to update product. Please try again.");
      } finally {
        setIsUpdating(false);
      }
    });
    setIsConfirmDialogOpen(true);
  };

  const handleDeleteProduct = (product: ProductType) => {
    setProductToDelete(product);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteProduct = async () => {
    if (!productToDelete || !productToDelete.id) return;

    setIsDeleting(true);
    try {
      // Delete from Firebase
      await deleteProducts(productToDelete.id);

      // Update local state
      setProducts(
        products.filter((product) => product.id !== productToDelete.id),
      );

      setIsDeleteDialogOpen(false);
      setProductToDelete(null);
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Failed to delete product. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Quick price update function
  const handleQuickPriceUpdate = async (
    product: ProductType,
    newPrice: number,
  ) => {
    if (!product.id || newPrice <= 0) return;

    setIsUpdating(true);
    try {
      await updateProducts(product.id, {
        price: newPrice.toString(),
      });

      setProducts(
        products.map((p) =>
          p.id === product.id ? { ...p, price: newPrice } : p,
        ),
      );
    } catch (error) {
      console.error("Error updating price:", error);
      alert("Failed to update price. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  if (
    sessionStorage.getItem("user-role") !== "admin" &&
    sessionStorage.getItem("user-role") !== "supervisor"
  ) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-md p-6 max-w-md w-full">
          <div className="text-center">
            <div className="text-red-500 text-5xl mb-4">🚫</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Access Denied
            </h3>
            <p className="text-gray-600">
              You don't have permission to access product management.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ currentUser: effectiveCurrentUser }}>
      <div className="p-4 mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Product Management
            </h1>
            <p className="text-gray-600 mt-1">
              Manage products and their pricing in the system.
            </p>
          </div>

          <button
            onClick={() => setIsDialogOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Package className="h-4 w-4" />
            Add Product
          </button>
        </div>

        {/* Products Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">
              System Products
            </h2>
            <p className="text-gray-600 mt-1">
              All products registered in the system. Click on price to edit
              quickly.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product Name
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price (LKR)
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {products.map((product) => (
                  <ProductRow
                    key={product.id}
                    product={product}
                    onEdit={handleEditProduct}
                    onDelete={handleDeleteProduct}
                    onQuickPriceUpdate={handleQuickPriceUpdate}
                    isUpdating={isUpdating}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {products.length === 0 && (
            <div className="text-center py-12">
              <Package className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                No products
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by creating a new product.
              </p>
            </div>
          )}
        </div>

        {/* Add Product Dialog */}
        {isDialogOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  Add New Product
                </h3>
                <p className="text-gray-600 mt-1">
                  Create a new product entry.
                </p>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Product Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={newProduct.name}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, name: e.target.value })
                    }
                    placeholder="Enter product name"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="price"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Price (LKR)
                  </label>
                  <div className="relative">
                    <input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={newProduct.price}
                      onChange={(e) =>
                        setNewProduct({
                          ...newProduct,
                          price: parseFloat(e.target.value) || 0,
                        })
                      }
                      placeholder="0.00"
                      className="w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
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
                  onClick={handleAddProduct}
                  disabled={
                    !newProduct.name || newProduct.price <= 0 || isCreating
                  }
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-md transition-colors"
                >
                  {isCreating ? "Adding..." : "Add Product"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Product Dialog */}
        {isEditDialogOpen && editProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  Edit Product
                </h3>
                <p className="text-gray-600 mt-1">
                  Update product information.
                </p>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label
                    htmlFor="edit-name"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Product Name
                  </label>
                  <input
                    id="edit-name"
                    type="text"
                    value={editProduct.name}
                    onChange={(e) =>
                      setEditProduct({ ...editProduct, name: e.target.value })
                    }
                    placeholder="Enter product name"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-price"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Price (LKR)
                  </label>
                  <div className="relative">
                    <input
                      id="edit-price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={editProduct.price}
                      onChange={(e) =>
                        setEditProduct({
                          ...editProduct,
                          price: parseFloat(e.target.value) || 0,
                        })
                      }
                      placeholder="0.00"
                      className="w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setIsEditDialogOpen(false);
                    setEditProduct(null);
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveChanges}
                  disabled={
                    !editProduct.name || editProduct.price <= 0 || isUpdating
                  }
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-md transition-colors"
                >
                  {isUpdating ? "Saving..." : "Save Changes"}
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
                  Are you sure you want to save these changes to the product?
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
                    disabled={isUpdating}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-md transition-colors"
                  >
                    {isUpdating ? "Saving..." : "Confirm"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        {isDeleteDialogOpen && productToDelete && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-sm w-full">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Confirm Delete
                </h3>
                <p className="text-gray-600 mb-2">
                  Are you sure you want to delete "{productToDelete.name}"?
                </p>
                <p className="text-gray-500 text-sm mb-6">
                  This action cannot be undone.
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => {
                      setIsDeleteDialogOpen(false);
                      setProductToDelete(null);
                    }}
                    className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmDeleteProduct}
                    disabled={isDeleting}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 text-white rounded-md transition-colors"
                  >
                    {isDeleting ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AuthContext.Provider>
  );
};

// Separate component for product row with inline editing
const ProductRow: React.FC<{
  product: ProductType;
  onEdit: (product: ProductType) => void;
  onDelete: (product: ProductType) => void;
  onQuickPriceUpdate: (product: ProductType, newPrice: number) => void;
  isUpdating: boolean;
}> = ({ product, onEdit, onDelete, onQuickPriceUpdate, isUpdating }) => {
  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [tempPrice, setTempPrice] = useState(product.price);

  const handlePriceSubmit = () => {
    if (tempPrice > 0 && tempPrice !== product.price) {
      onQuickPriceUpdate(product, tempPrice);
    }
    setIsEditingPrice(false);
  };

  const handlePriceCancel = () => {
    setTempPrice(product.price);
    setIsEditingPrice(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handlePriceSubmit();
    } else if (e.key === "Escape") {
      handlePriceCancel();
    }
  };

  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="font-medium text-gray-900">{product.name}</div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-gray-900">
        {isEditingPrice ? (
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.01"
              min="0"
              value={tempPrice}
              onChange={(e) => setTempPrice(parseFloat(e.target.value) || 0)}
              onKeyDown={handleKeyPress}
              onBlur={handlePriceSubmit}
              className="w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              autoFocus
            />
          </div>
        ) : (
          <div
            className="flex items-center cursor-pointer hover:bg-blue-50 rounded px-2 py-1 transition-colors"
            onClick={() => setIsEditingPrice(true)}
            title="Click to edit price"
          >
            <span>{product.price.toFixed(2)}</span>
            <Edit className="h-3 w-3 ml-1 text-gray-400" />
          </div>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(product)}
            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
            title="Edit product"
            disabled={isUpdating}
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(product)}
            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
            title="Delete product"
            disabled={isUpdating}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
};

export default ProductManagement;
