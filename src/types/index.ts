export interface BulkTier {
  minQty: number;
  maxQty?: number;
  pricePerUnit: number;
  label: string;
  savingsPercent?: number;
}

export interface ProductSpecification {
  standard?: string; // e.g. "IS 269:2015"
  grade?: string; // e.g. "53 Grade OPC"
  packaging?: string; // e.g. "50 kg Moisture-Proof Bag"
  compressiveStrength?: string; // e.g. "53 MPa (28 Days)"
  settingTime?: string; // e.g. "30 - 600 min"
  dimensions?: string; // e.g. "600x600 mm"
  recommendedUses?: string[];
}

export interface Supplier {
  id: string;
  name: string;
  locality: string;
  city: string;
  pincode: string;
  distanceKm: number;
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  ordersFulfilled: number;
  phone: string;
  badge?: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  categorySlug: string;
  categoryName: string;
  grade?: string;
  shortDescription: string;
  fullDescription: string;
  unit: string; // e.g. "bag", "sq.ft", "1,000 pcs", "piece", "roll"
  unitWeightKg: number;
  price: number;
  mrp: number;
  inStock: boolean;
  inStockQty: number;
  rating: number;
  reviewCount: number;
  supplier: Supplier;
  bulkTiers: BulkTier[];
  specifications: ProductSpecification;
  imageUrl?: string;
  isFeatured?: boolean;
  isBestseller?: boolean;
  dispatchTimeHours: number;
  /** Present only on products mapped from the marketplace API. */
  orderItem?: {
    productId?: number;
    supplierProductId: number;
    supplierId: number;
  };
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  itemCount: number;
  description: string;
  badge?: string;
}

export interface FilterState {
  searchQuery: string;
  selectedCategory: string; // 'all' or slug
  selectedBrand: string[];
  selectedGrade: string[];
  maxDistanceKm: number; // e.g. 5, 15, 50
  verifiedOnly: boolean;
  inStockOnly: boolean;
  minPrice: number;
  maxPrice: number;
  sortBy: "proximity" | "price_asc" | "price_desc" | "fastest_delivery" | "rating";
}

export interface CartItem {
  product: Product;
  quantity: number;
  selected: boolean;
}

