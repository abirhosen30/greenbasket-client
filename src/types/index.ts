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

export interface Category {
  _id: string;
  name: string;
  slug: string;
  imageUrl?: string;
}

export interface Store {
  _id: string;
  name: string;
  slug: string;
  ownerId: string;
  description?: string;
  logoUrl?: string;
  isActive: boolean;
  rating?: number;
}

export interface Product {
  _id: string;
  storeId: string;
  storeName: string;
  categoryId: string;
  categoryName: string;
  name: string;
  description: string;
  imageUrl: string;
  regularPrice: number;
  discountedPrice?: number | null;
  unit: string;
  stockQty: number;
  isFeatured: boolean;
  isActive: boolean;
  createdAt?: string;
  store?: {
    _id: string;
    name: string;
    slug: string;
    rating: number;
  } | null;
}

export interface CartItem {
  productId: string;
  storeId: string;
  storeName: string;
  name: string;
  imageUrl: string;
  unit: string;
  regularPrice: number;
  discountedPrice?: number | null;
  unitPrice: number;
  quantity: number;
  stockQty: number;
  lineTotal: number;
}

export interface CartData {
  items: CartItem[];
  summary: {
    totalQuantity: number;
    subtotal: number;
    discount: number;
    totalPrice: number;
  };
}

export interface OrderItem {
  productId: string;
  name: string;
  imageUrl: string;
  unit: string;
  regularPrice: number;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  groupId: string;
  customerId: string;
  storeId: string;
  storeName: string;
  items: OrderItem[];
  deliveryInfo: {
    customerName: string;
    contactNumber: string;
    deliveryAddress: string;
  };
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  transactionId?: string;
  createdAt: string;
}

export interface AdminManagerRow {
  _id: string;
  name: string;
  email: string;
  photoUrl: string;
  phone?: string;
  isActive: boolean;
  storeId?: string;
  storeName?: string | null;
  storeActive: boolean;
  createdAt: string;
}

export interface AdminTransactionRow {
  _id: string;
  tranId: string;
  orderNumbers: string[];
  customerName: string;
  customerEmail: string;
  amount: number;
  currency: string;
  gateway: PaymentMethod;
  paymentStatus: string;
  paidAt?: string | null;
  createdAt: string;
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
