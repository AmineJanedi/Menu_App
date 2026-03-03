// ==========================
// PRODUCT TYPES
// ==========================

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
}


// ==========================
// CART TYPES
// ==========================

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  note: string;
}


// ==========================
// ORDER TYPES (for Firebase)
// ==========================

export type OrderStatus =
  | "pending"
  | "preparing"
  | "ready"
  | "delivered"
  | "cancelled";

export interface Order {
  id?: string; // Firestore document ID
  items: CartItem[];
  total: number;
  status: OrderStatus;
  createdAt: any; // Firestore Timestamp
}


// ==========================
// USER TYPES (Future Auth)
// ==========================

export type UserRole =
  | "admin"
  | "chef"
  | "delivery"
  | "customer";

export interface AppUser {
  uid: string;
  email: string;
  role: UserRole;
}