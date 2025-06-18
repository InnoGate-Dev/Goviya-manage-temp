// productManutil.ts
const backendUrl = "http://localhost:18080";

interface ApiProduct {
  id: string;
  name: string;
  price: string; // Accept string from backend
  addedBy: string;
}

export async function CreateProduct(product: ApiProduct) {
  const token = sessionStorage.getItem("farmer-manage-auth-token");
  const response = await fetch(`${backendUrl}/products/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      name: product.name,
      price: product.price,
      addedBy: product.addedBy,
    }),
  });

  if (!response.ok) {
    throw new Error(`Error creating product: ${response.statusText}`);
  }

  return response.json();
}

export async function FetchProducts() {
  try {
    const currentUser = sessionStorage.getItem("farmer-manage-auth-token");
    if (!currentUser) {
      window.location.href = "/login";
      return [];
    }
    let token = currentUser;
    try {
      const parsedToken = JSON.parse(currentUser);
      token =
        parsedToken.token ||
        parsedToken.access_token ||
        parsedToken.accessToken ||
        parsedToken;
    } catch (e) {
      token = currentUser;
    }
    const response = await fetch(`${backendUrl}/products/`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401) {
      //  console.warn("Authentication failed. Token may be expired or invalid.");
      sessionStorage.removeItem("farmer-manage-auth-token");
      window.location.href = "/login";
      return [];
    }

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (e) {
        errorMessage = response.statusText || errorMessage;
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    // console.log("API Response:", data);
    return data;
  } catch (error) {
    // console.error("Error fetching users:", error);

    // If it's a network error or other non-HTTP error
    if (error.name === "TypeError" && error.message.includes("fetch")) {
      console.error(
        "Network error: Please check your internet connection or backend URL",
      );
    }

    return [];
  }
}
