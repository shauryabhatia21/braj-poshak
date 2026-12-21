export type CategoryId =
  | "all"
  | "midrange"
  | "uppermid"
  | "premium"
  | "lights"
  | "simple"
  | "shringar"
  | "seva"
  | (string & {});

export interface CategoryItem {
  id: Exclude<CategoryId, "all">;
  label: string;
  shortLabel: string;
  subtitle: string;
  image: string;
  order: number;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ProductSpecs {
  material: string;
  height: string;
  wrapping: string;
  care: string;
  dispatch: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: Exclude<CategoryId, "all">;
  description: string;
  /** Null means price is nil / "Price on Request" until set by admin */
  price: number | null;
  compareAtPrice: number | null;
  images: string[];
  variants: string[];
  inStock: boolean;
  isBestSeller: boolean;
  isViral?: boolean;
  badge?: string;
  specs: ProductSpecs;
  reviews: Review[];
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: "percent" | "flat";
  value: number;
  minOrder: number;
  active: boolean;
  description: string;
}

export interface BrandImages {
  logo: string;
  krishna: string;
  radha: string;
}

export interface StoreSettings {
  brandName: string;
  brandTagline: string;
  ownerLine: string;
  designerCredit: string;
  whatsappNumber: string;
  contactEmail: string;
  announcements: string[];
  brandImages?: BrandImages;
}

export interface StoreData {
  seedVersion?: number;
  categories: CategoryItem[];
  products: Product[];
  coupons: Coupon[];
  settings: StoreSettings;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  price: number | null;
  image: string;
  variant: string;
  quantity: number;
  giftNote: string;
}
