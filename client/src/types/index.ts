export type User = {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string;
};

export type Product = {
  id: string;
  category_id: string;
  category_name: string;
  name: string;
  description: string | null;
  price: number;
  stock_quantity: number;
  image_url: string | null;
  rating: number;
  is_active: number;
};

export type CartItem = {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  image_url: string | null;
  stock_quantity: number;
};

export type Coupon = {
  code: string;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  min_purchase: number;
};

export type Order = {
  id: string;
  order_number: string;
  status: string;
  subtotal: number;
  discount: number;
  total: number;
  shipping_address: any;
  created_at: string;
  items?: Array<{
    product_id: string;
    product_name: string;
    quantity: number;
    price: number;
  }>;
};

export type ApiResponse<T = any> = {
  success: boolean;
  data?: T;
  token?: string;
  user?: User;
  items?: CartItem[];
  subtotal?: number;
  item_count?: number;
  error?: string;
  meta?: any;
};
