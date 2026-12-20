import type { Category, Product, ProductSpecification } from "../types";
import type {
  CatalogProduct,
  Category as ApiCategory,
  ProductSupplierList,
  Supplier as ApiSupplier,
} from "../types/api";

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const WEIGHT_PATTERN =
  /(\d+(?:\.\d+)?)\s*(kg|kgs|kilograms?|g|gm|gms|grams?|mt|metric\s*tonnes?|metric\s*tons?|tonnes?|tons?|quintals?)\b/i;

const UNIT_ONLY_WEIGHT_KG: Record<string, number> = {
  kg: 1,
  kgs: 1,
  kilogram: 1,
  kilograms: 1,
  g: 0.001,
  gm: 0.001,
  gms: 0.001,
  gram: 0.001,
  grams: 0.001,
  mt: 1000,
  "metric ton": 1000,
  "metric tons": 1000,
  "metric tonne": 1000,
  "metric tonnes": 1000,
  ton: 1000,
  tons: 1000,
  tonne: 1000,
  tonnes: 1000,
  quintal: 100,
  quintals: 100,
};

const toPositiveNumber = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return value;
  }
  if (typeof value === "string") {
    const parsed = Number(value.trim());
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return null;
};

/** Parses an explicit weight with mass unit (e.g. "50 kg", "500 g", "1 MT") into kilograms. */
export const parseWeightKgFromText = (text?: string | null): number | null => {
  if (!text) return null;
  const trimmed = text.trim();
  if (!trimmed) return null;

  const match = WEIGHT_PATTERN.exec(trimmed);
  if (match) {
    const quantity = Number(match[1]);
    const unitKey = match[2].toLowerCase().replace(/\s+/g, " ");
    const multiplier = UNIT_ONLY_WEIGHT_KG[unitKey];
    if (Number.isFinite(quantity) && quantity > 0 && multiplier) {
      return quantity * multiplier;
    }
  }

  const normalizedUnit = trimmed.toLowerCase().replace(/\s+/g, " ");
  if (normalizedUnit in UNIT_ONLY_WEIGHT_KG) {
    return UNIT_ONLY_WEIGHT_KG[normalizedUnit];
  }

  return null;
};

/**
 * Resolves per-unit weight in kilograms from backend product specifications,
 * structured weight fields, unit labels, or product descriptions.
 */
export const resolveUnitWeightKg = (product: CatalogProduct): number => {
  const specs = product.specifications;

  const directWeight =
    toPositiveNumber(product.unitWeightKg) ??
    toPositiveNumber(product.weightKg) ??
    toPositiveNumber(specs?.unitWeightKg) ??
    toPositiveNumber(specs?.weightKg);
  if (directWeight !== null) return directWeight;

  const parsedExplicitWeight =
    toPositiveNumber(product.weight) ??
    parseWeightKgFromText(typeof product.weight === "string" ? product.weight : null) ??
    toPositiveNumber(specs?.weight) ??
    parseWeightKgFromText(typeof specs?.weight === "string" ? specs.weight : null);
  if (parsedExplicitWeight !== null) return parsedExplicitWeight;

  const parsedTextWeight =
    parseWeightKgFromText(specs?.packaging) ??
    parseWeightKgFromText(product.unit) ??
    parseWeightKgFromText(product.description) ??
    parseWeightKgFromText(product.name);
  if (parsedTextWeight !== null) return parsedTextWeight;

  return 1;
};

export const toCategoryViewModel = (
  category: ApiCategory,
  itemCount = 0,
): Category => ({
  id: String(category.id),
  name: category.name,
  slug: slugify(category.name),
  itemCount,
  description: category.description ?? "",
});

/**
 * Converts normalized catalog and supplier DTOs to the view model consumed by
 * the existing product cards. UI-specific defaults deliberately live here,
 * rather than being spread through components.
 */
export const toProductViewModel = (
  product: CatalogProduct,
  productSuppliers: ProductSupplierList,
  category?: ApiCategory,
  supplier?: ApiSupplier,
): Product | null => {
  const offer = productSuppliers.suppliers
    .filter((candidate) => candidate.availabilityStatus === "IN_STOCK")
    .sort((a, b) => a.price - b.price)[0];

  if (!offer) return null;

  const categoryName = category?.name ?? "Construction supplies";
  const supplierCity = supplier?.city ?? "Local supplier";
  const supplierName = supplier?.shopName || supplier?.businessName || offer.supplierName;
  const unitWeightKg = resolveUnitWeightKg(product);

  const specifications: ProductSpecification = {
    standard: product.specifications?.standard,
    grade: product.specifications?.grade,
    packaging: product.specifications?.packaging ?? (unitWeightKg > 1 ? `${unitWeightKg} kg ${product.unit}` : product.unit),
    compressiveStrength: product.specifications?.compressiveStrength,
    settingTime: product.specifications?.settingTime,
    dimensions: product.specifications?.dimensions,
    recommendedUses: product.specifications?.recommendedUses,
  };

  return {
    // A supplier product is a purchasable offer; using it as the UI key avoids
    // merging different suppliers' prices for the same catalog SKU.
    id: `supplier-product-${offer.supplierProductId}`,
    name: product.name,
    brand: product.sku.split(/[-_\s]/)[0] || "Buildzzy",
    categorySlug: slugify(categoryName),
    categoryName,
    grade: product.specifications?.grade,
    shortDescription: product.description ?? `${product.name} (${product.unit})`,
    fullDescription: product.description ?? `${product.name} supplied by ${supplierName}.`,
    unit: product.unit,
    unitWeightKg,
    price: offer.price,
    mrp: offer.price,
    inStock: true,
    inStockQty: 0,
    rating: 0,
    reviewCount: 0,
    supplier: {
      id: String(offer.supplierId),
      name: supplierName,
      locality: supplier?.serviceArea || supplierCity,
      city: supplierCity,
      pincode: "",
      distanceKm: 0,
      rating: 0,
      reviewCount: 0,
      isVerified: supplier?.adminVerified ?? false,
      ordersFulfilled: 0,
      phone: supplier?.phone ?? "",
    },
    bulkTiers: [],
    specifications,
    dispatchTimeHours: 0,
    orderItem: {
      productId: product.id,
      supplierProductId: offer.supplierProductId,
      supplierId: offer.supplierId,
    },
  };
};

/**
 * Hydrates catalog products with their supplier offers and best-effort supplier
 * profiles, mapping them into UI-ready product view models.
 */
export const hydrateMarketplaceProducts = async (
  catalogProducts: CatalogProduct[],
  categories: ApiCategory[],
  fetchProductSuppliers: (productId: number) => Promise<ProductSupplierList>,
  fetchSupplier: (supplierId: number) => Promise<ApiSupplier>,
): Promise<Product[]> => {
  const supplierLists = await Promise.all(
    catalogProducts.map((product) => fetchProductSuppliers(product.id)),
  );

  const supplierIds = Array.from(
    new Set(
      supplierLists.flatMap((list) =>
        list.suppliers
          .filter((offer) => offer.availabilityStatus === "IN_STOCK")
          .map((offer) => offer.supplierId),
      ),
    ),
  );

  const supplierEntries = await Promise.all(
    supplierIds.map(async (supplierId): Promise<[number, ApiSupplier | undefined]> => {
      try {
        const supplier = await fetchSupplier(supplierId);
        return [supplierId, supplier];
      } catch {
        return [supplierId, undefined];
      }
    }),
  );

  const suppliersById = new Map<number, ApiSupplier>();
  for (const [id, supplier] of supplierEntries) {
    if (supplier) suppliersById.set(id, supplier);
  }

  const categoriesById = new Map(
    categories.map((category) => [category.id, category]),
  );

  return catalogProducts.flatMap((product, index) => {
    const supplierList = supplierLists[index];
    const primaryOffer = supplierList.suppliers
      .filter((candidate) => candidate.availabilityStatus === "IN_STOCK")
      .sort((a, b) => a.price - b.price)[0];

    const mapped = toProductViewModel(
      product,
      supplierList,
      categoriesById.get(product.categoryId),
      primaryOffer ? suppliersById.get(primaryOffer.supplierId) : undefined,
    );
    return mapped ? [mapped] : [];
  });
};
