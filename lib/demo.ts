// Shared constants and types. The records live in Supabase and are simulated.
export const PLANS = [999, 1499, 5199, 21999];
export const CITIES = ["Deesa", "Palanpur", "Malgadh", "Patan"];
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export type Data = {
  customers: Record<string, string>;
  items: [string, string, number, number][];
  sellers: { id: string; city: string; plan: number; joined: string }[];
  orders: { id: string; date: string; sellerId: string; city: string; category: string; status: string; type: string; method: string; payment: string; value: number; minutes: number }[];
  products: { id: string; sellerId: string; city: string; category: string; stock: number; reorder: number; price: number }[];
  bookings: { id: string; date: string; city: string; service: string; provider: string; value: number; status: string }[];
};
