import type { ApplicationStatus, BusinessStatus, MembershipRole, SupplierBusiness, SupplierBusinessDetails, SupplierMembership, SupplierOffer, SupplierOfferInput, SupplierOnboardingApplication } from "../types/supplier";

export const supplierCatalog = [
  { id: 1, name: "UltraTech OPC 53 Grade Cement", unit: "bag" },
  { id: 2, name: "TMT Steel Bars", unit: "tonne" },
];

/** In-memory development simulation, isolated from the public commerce store. */
export class MockSupplierStore {
  private applications = new Map<string, SupplierOnboardingApplication>();
  private businesses = new Map<string, SupplierBusiness>();
  private memberships = new Map<string, Array<{ businessId: string; role: MembershipRole }>>();
  private offers = new Map<string, SupplierOffer[]>();
  private nextId = 1;
  reset() { this.applications.clear(); this.businesses.clear(); this.memberships.clear(); this.offers.clear(); this.nextId = 1; }
  listMemberships(userId: string): SupplierMembership[] {
    return (this.memberships.get(userId) ?? []).flatMap(({ businessId, role }) => {
      const business = this.businesses.get(businessId);
      return business ? [{ business: { ...business }, role }] : [];
    });
  }
  application(userId: string) { return this.applications.get(userId); }
  saveApplication(userId: string, details: SupplierBusinessDetails, submit: boolean) {
    const current = this.application(userId);
    if (current && !["DRAFT", "CHANGES_REQUESTED"].includes(current.status)) return null;
    const application: SupplierOnboardingApplication = { id: current?.id ?? `application-${this.nextId++}`, status: submit ? "SUBMITTED" : "DRAFT", details, businessId: current?.businessId ?? null };
    this.applications.set(userId, application);
    return application;
  }
  canManage(userId: string, businessId: string) {
    const member = this.listMemberships(userId).find((entry) => entry.business.id === businessId);
    return !!member && member.business.status === "ACTIVE" && (member.role === "OWNER" || member.role === "MANAGER");
  }
  updateBusiness(businessId: string, details: SupplierBusinessDetails) {
    const business = this.businesses.get(businessId)!;
    const updated = { ...business, ...details };
    this.businesses.set(businessId, updated);
    return updated;
  }
  listOffers(businessId: string) { return this.offers.get(businessId) ?? []; }
  saveOffer(businessId: string, input: SupplierOfferInput, offerId?: string) {
    const product = supplierCatalog.find((item) => item.id === input.productId);
    const offers = this.listOffers(businessId);
    const existing = offerId ? offers.find((item) => item.id === offerId) : undefined;
    if (!product || (offerId && !existing) || offers.some((item) => item.productId === input.productId && item.id !== offerId)) return null;
    const offer = { ...input, id: existing?.id ?? `offer-${this.nextId++}`, productName: product.name };
    this.offers.set(businessId, [...offers.filter((item) => item.id !== offer.id), offer]);
    return offer;
  }
  /** Explicit fixtures for tests and developer scenarios; never an approval API. */
  seed(userId: string, details: SupplierBusinessDetails, status: BusinessStatus, role: MembershipRole = "OWNER", applicationStatus: ApplicationStatus = "APPROVED") {
    const id = `business-${this.nextId++}`;
    this.businesses.set(id, { id, status, ...details });
    this.memberships.set(userId, [...(this.memberships.get(userId) ?? []), { businessId: id, role }]);
    this.applications.set(userId, { id: `application-${this.nextId++}`, status: applicationStatus, details, businessId: id });
    return id;
  }
}
export const mockSupplierStore = new MockSupplierStore();
