import { Advertisement } from "@/types/user";

const backendUrl = "http://localhost:18080";

export async function FetchAds(token: string): Promise<Advertisement[]> {
  const response = await fetch(`${backendUrl}/advertisements/`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch advertisements");
  }

  const data = await response.json();
  return data.data.map((item: any) => ({
    id: item.id,
    title: item.title,
    content: item.description,
    type: "product", // If your API returns a type, map it here
    status: item.isAvailable ? "active" : "inactive",
    createdBy: item.createdBy,
    createdAt: new Date(), // Replace with item.createdAt if available
  }));
}
