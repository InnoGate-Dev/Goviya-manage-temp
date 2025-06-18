const backendUrl = "http://localhost:18080";

export async function FetchUsers() {
  try {
    const currentUser = sessionStorage.getItem("farmer-manage-auth-token");
    console.log("Making request to:", `${backendUrl}/users/`);
    console.log("Auth token:", currentUser ? "Present" : "Missing");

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
    const response = await fetch(`${backendUrl}/users/`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401) {
      console.warn("Authentication failed. Token may be expired or invalid.");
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
    console.log("API Response:", data);
    return data;
  } catch (error) {
    console.error("Error fetching users:", error);

    // If it's a network error or other non-HTTP error
    if (error.name === "TypeError" && error.message.includes("fetch")) {
      console.error(
        "Network error: Please check your internet connection or backend URL",
      );
    }

    return [];
  }
}

export interface User {
  id: string;
  name: string;
  username: string;
  password: string;
  contact_number: string;
  role: string;
}

export async function CreateUser(user: User) {
  try {
    const currentUser = sessionStorage.getItem("farmer-manage-auth-token");

    // Validate required fields
    if (!user.name || !user.username || !user.password) {
      throw new Error("Name, username, and password are required");
    }

    // Clean the user object - remove empty id if it's auto-generated
    const userPayload = {
      ...user,
    };

    // Remove undefined fields
    Object.keys(userPayload).forEach(
      (key) => userPayload[key] === undefined && delete userPayload[key],
    );

    console.log("Sending user data:", userPayload);

    const response = await fetch(`${backendUrl}/users/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(currentUser && { Authorization: `Bearer ${currentUser}` }),
      },
      body: JSON.stringify(userPayload),
    });

    console.log("Response status:", response.status);
    console.log("Response headers:", response.headers);

    // Get response text first to see what the server is returning
    const responseText = await response.text();
    console.log("Raw response:", responseText);

    if (!response.ok) {
      // Try to parse error message from response
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = JSON.parse(responseText);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (e) {
        // If response isn't JSON, use the text as error message
        errorMessage = responseText || errorMessage;
      }
      throw new Error(errorMessage);
    }

    // Parse successful response
    const data = responseText ? JSON.parse(responseText) : {};
    console.log("API Response:", data);
    return data;
  } catch (error) {
    console.error("Error creating user:", error);
    // Re-throw with more context
    throw error;
  }
}
