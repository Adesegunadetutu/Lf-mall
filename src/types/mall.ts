export type BrandId = 'fitwears' | 'cakes' | 'cafe';

export interface Product {
  id: string;
  brand: BrandId;
  name: string;
  description: string;
  price: number;
  image_url?: string | null;
  option_label: string;
  options: string[];
  in_stock?: boolean;
  emoji?: string;
}

export interface BrandConfig {
  id: BrandId;
  name: string;
  shortTitle: string;
  circleCode: string;
  tagline: string;
  collectionTag: string;
  description: string;
  badge: string;
  emoji: string;
  dotColor: string;
  heroCardBg: string;
  sectionCardHeader: string;
  pillBg: string;
  pillText: string;
  btnBg: string;
  featured?: boolean;
  fallbackProducts: Product[];
}

export interface CartItem {
  id: string;
  brandId: BrandId;
  brandName: string;
  name: string;
  price: number;
  image_url?: string | null;
  emoji: string;
  optionLabel: string;
  option: string;
  qty: number;
}

export interface MallOrder {
  id: string;
  order_code: string;
  customer_name: string;
  customer_phone?: string;
  fulfillment_type: string;
  delivery_address: string;
  note?: string;
  items: CartItem[];
  total_amount: number;
  payment_method: string;
  payment_status: 'pending' | 'completed';
  created_at: string;
}
