export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: Record<string, string[]>;
}

export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number | string;
  stock: number;
  image_url?: string | null;
  image?: string | null;
}

export interface PageMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface Paginated<T> {
  items: T[];
  meta: PageMeta;
}

export interface OrderItem {
  id: number;
  product_id: number;
  product_name?: string;
  name?: string;
  quantity: number;
  unit_price?: number | string;
  price?: number | string;
  subtotal?: number | string;
}

export interface Order {
  id: number;
  status: string;
  total: number | string;
  created_at?: string;
  client_secret?: string | null;
  items?: OrderItem[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  role?: string;
}

export interface CartLine {
  product: Pick<Product, "id" | "name" | "price" | "stock"> & { image_url?: string | null };
  quantity: number;
}

export type ActionState = {
  ok: boolean;
  message?: string;
  errors?: Record<string, string[]>;
};
