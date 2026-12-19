export type UserRole = "ADMIN" | "MANAGER" | "CUSTOMER";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "READY_FOR_DELIVERY"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus = "UNPAID" | "PAID" | "FAILED" | "CANCELLED";
export type PaymentMethod = "COD" | "SSLCOMMERZ";

export interface User {
  _id: string;
  name: string;
  email: string;
  photoUrl: string;
  role: UserRole;
  isActive: boolean;
  storeId?: string;
  storeName?: string;
  phone?: string;
  address?: string;
  createdAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
  errors?: Record<string, string[]>;
}
