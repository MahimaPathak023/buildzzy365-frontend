/** Provisional supplier-owned API models; backend reconciliation is required. */
export type ApplicationStatus = "DRAFT" | "SUBMITTED" | "UNDER_REVIEW" | "CHANGES_REQUESTED" | "APPROVED" | "REJECTED";
export type BusinessStatus = "PENDING" | "ACTIVE" | "SUSPENDED" | "DEACTIVATED";
export type MembershipRole = "OWNER" | "MANAGER" | "STAFF";

export interface SupplierBusinessDetails {
  businessName: string;
  shopName: string;
  contactName: string;
  phone: string;
  gstNumber: string;
  address: string;
  city: string;
  pincode: string;
  serviceArea: string;
}
export interface SupplierBusiness extends SupplierBusinessDetails {
  id: string;
  status: BusinessStatus;
}
export interface SupplierMembership {
  business: SupplierBusiness;
  role: MembershipRole;
}
export interface SupplierOnboardingApplication {
  id: string;
  status: ApplicationStatus;
  details: SupplierBusinessDetails;
  businessId: string | null;
  reviewNotes?: string;
}
export interface SupplierOffer {
  id: string;
  productId: number;
  productName: string;
  price: number;
  availabilityStatus: "IN_STOCK" | "OUT_OF_STOCK";
  active: boolean;
}
export interface SupplierCatalogProduct { id: number; name: string; unit: string }
export type SupplierOfferInput = Pick<SupplierOffer, "productId" | "price" | "availabilityStatus" | "active">;
