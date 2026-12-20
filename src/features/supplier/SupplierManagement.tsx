import { useState } from "react";
import { Link, Outlet, useNavigate, useOutletContext, useParams, useSearchParams } from "react-router";
import { useApplicationQuery, useCatalogQuery, useMembershipsQuery, useOffersQuery, useSaveOfferMutation, useUpdateBusinessMutation } from "../../services/supplierApi";
import type { SupplierBusinessDetails, SupplierMembership, SupplierOfferInput } from "../../types/supplier";
import { ApiProblem, BusinessFields, SupplierLayout } from "./SupplierCommon";
import { buttonClass } from "./supplierConstants";

interface Context { membership: SupplierMembership; suffix: string; canManage: boolean }
const useBusiness = () => useOutletContext<Context>();

export function SupplierRoute() {
  const { data: memberships, error, isFetching, refetch } = useMembershipsQuery(undefined, { refetchOnMountOrArgChange: true });
  const [search, setSearch] = useSearchParams();
  const chosen = search.get("business");
  const membership = memberships?.find((item) => item.business.id === chosen) ?? (!chosen ? memberships?.[0] : undefined);
  if (isFetching) return <SupplierLayout title="Supplier account"><p role="status">Loading supplier account…</p></SupplierLayout>;
  if (error) return <SupplierLayout title="Supplier account"><ApiProblem error={error} retry={() => void refetch()} /></SupplierLayout>;
  if (!membership) return <SupplierLayout title="Supplier account"><p>{chosen ? "This business is not available to your account." : "You do not have a supplier business yet."}</p><Link className={buttonClass} to="/supplier/onboarding">View onboarding</Link></SupplierLayout>;
  const canManage = membership.business.status === "ACTIVE" && ["OWNER", "MANAGER"].includes(membership.role);
  const suffix = `?business=${encodeURIComponent(membership.business.id)}`;
  return <SupplierLayout title="Supplier account">
    <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4"><label className="text-sm font-bold">Business <select aria-label="Business" className="ml-2 rounded-lg border border-slate-300 p-2" value={membership.business.id} onChange={(event) => setSearch({ business: event.target.value })}>{memberships?.map((m) => <option key={m.business.id} value={m.business.id}>{m.business.shopName}</option>)}</select></label><span className="text-sm">{membership.role} · {membership.business.status}</span></div>
    <nav aria-label="Supplier navigation" className="flex flex-wrap gap-4 text-sm font-bold text-[#086B3A]"><Link to={`/supplier/dashboard${suffix}`}>Dashboard</Link>{canManage && <><Link to={`/supplier/profile${suffix}`}>Business profile</Link><Link to={`/supplier/offers${suffix}`}>Offers</Link></>}<Link to="/supplier/onboarding">Application</Link></nav>
    <Outlet context={{ membership, suffix, canManage }} />
  </SupplierLayout>;
}
function ManagementGuard({ children }: { children: React.ReactNode }) {
  const { canManage } = useBusiness();
  return canManage ? children : <div role="alert" className="rounded-xl bg-amber-50 p-4 text-sm">Management is unavailable for this business status or membership role.</div>;
}
export function SupplierDashboard() {
  const { membership, canManage, suffix } = useBusiness();
  const application = useApplicationQuery(undefined, { refetchOnMountOrArgChange: true });
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"><h2 className="text-lg font-bold">{membership.business.shopName}</h2><p>Business status: <strong>{membership.business.status}</strong></p><p>Membership: <strong>{membership.role}</strong></p>{!application.error && application.data && <p>Current application: {application.data.status.replaceAll("_", " ")}</p>}{application.error && "status" in application.error && application.error.status !== 404 && <ApiProblem error={application.error} retry={() => void application.refetch()} />}{canManage ? <Link className={buttonClass} to={`/supplier/offers${suffix}`}>Manage offers</Link> : <p className="text-sm text-slate-600">Management actions require an active business and an owner or manager membership.</p>}</section>;
}
function ProfileForm({ membership }: { membership: SupplierMembership }) {
  const { businessName, shopName, contactName, phone, gstNumber, address, city, pincode, serviceArea } = membership.business;
  const [details, setDetails] = useState<SupplierBusinessDetails>({ businessName, shopName, contactName, phone, gstNumber, address, city, pincode, serviceArea });
  const [update, result] = useUpdateBusinessMutation();
  return <form className="space-y-4 rounded-2xl bg-white p-5 border border-slate-200" onSubmit={async (event) => { event.preventDefault(); try { await update({ businessId: membership.business.id, details }).unwrap(); } catch { /* rendered below */ } }}><h2 className="font-bold text-lg">Business profile</h2><BusinessFields value={details} onChange={setDetails} />{result.error && <ApiProblem error={result.error} />}{result.isSuccess && <p role="status">Profile saved.</p>}<button className={buttonClass} disabled={result.isLoading}>Save profile</button></form>;
}
export function SupplierProfile() { const { membership } = useBusiness(); return <ManagementGuard><ProfileForm key={membership.business.id} membership={membership} /></ManagementGuard>; }
function OffersContent() {
  const { membership, suffix } = useBusiness();
  const { data, error, isFetching, refetch } = useOffersQuery(membership.business.id, { refetchOnMountOrArgChange: true });
  return <section className="rounded-2xl bg-white p-5 border border-slate-200 space-y-4"><div className="flex flex-wrap justify-between gap-3"><h2 className="text-lg font-bold">Your offers</h2><Link className={buttonClass} to={`/supplier/offers/new${suffix}`}>Add offer</Link></div>{isFetching ? <p role="status">Loading offers…</p> : error ? <ApiProblem error={error} retry={() => void refetch()} /> : !data?.length ? <p>No offers yet.</p> : <ul className="divide-y divide-slate-200">{data.map((offer) => <li key={offer.id} className="py-3 flex flex-wrap justify-between gap-3"><div><strong>{offer.productName}</strong><p className="text-sm text-slate-600">₹{offer.price} · {offer.availabilityStatus.replaceAll("_", " ")} · {offer.active ? "Active" : "Inactive"}</p></div><Link className="text-sm font-bold text-[#086B3A] underline" to={`/supplier/offers/${encodeURIComponent(offer.id)}/edit${suffix}`}>Edit</Link></li>)}</ul>}</section>;
}
export function SupplierOffers() { return <ManagementGuard><OffersContent /></ManagementGuard>; }
function OfferEditor() {
  const { membership, suffix } = useBusiness(); const { offerId } = useParams(); const navigate = useNavigate();
  const catalog = useCatalogQuery(membership.business.id, { refetchOnMountOrArgChange: true });
  const offers = useOffersQuery(membership.business.id, { refetchOnMountOrArgChange: true });
  const existing = offers.data?.find((item) => item.id === offerId);
  if (catalog.isFetching || offers.isFetching) return <p role="status">Loading offer…</p>;
  if (catalog.error || offers.error) return <ApiProblem error={catalog.error ?? offers.error} retry={() => { void catalog.refetch(); void offers.refetch(); }} />;
  if (offerId && !existing) return <p role="alert">Offer not found for this business.</p>;
  return <OfferForm key={`${membership.business.id}:${offerId ?? "new"}`} initial={existing} products={catalog.data ?? []} onDone={() => navigate(`/supplier/offers${suffix}`)} />;
}
function OfferForm({ initial, products, onDone }: { initial?: SupplierOfferInput & { id: string }; products: Array<{ id: number; name: string }>; onDone: () => void }) {
  const { membership } = useBusiness(); const [save, result] = useSaveOfferMutation();
  const [productId, setProductId] = useState(initial?.productId ?? products[0]?.id ?? 0); const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [availabilityStatus, setAvailability] = useState<SupplierOfferInput["availabilityStatus"]>(initial?.availabilityStatus ?? "IN_STOCK"); const [active, setActive] = useState(initial?.active ?? true);
  return <form className="space-y-4 rounded-2xl bg-white p-5 border border-slate-200" onSubmit={async (event) => { event.preventDefault(); try { await save({ businessId: membership.business.id, offerId: initial?.id, body: { productId, price: Number(price), availabilityStatus, active } }).unwrap(); onDone(); } catch { /* rendered below */ } }}><h2 className="font-bold text-lg">{initial ? "Edit offer" : "Add offer"}</h2>
    <label className="block text-sm font-bold">Product<select className="block w-full rounded-xl border border-slate-300 p-2 mt-1" value={productId} onChange={(e) => setProductId(Number(e.target.value))} required>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    <label className="block text-sm font-bold">Price (₹)<input className="block w-full rounded-xl border border-slate-300 p-2 mt-1" type="number" min="0.01" step="0.01" required value={price} onChange={(e) => setPrice(e.target.value)} /></label>
    <label className="block text-sm font-bold">Availability<select className="block w-full rounded-xl border border-slate-300 p-2 mt-1" value={availabilityStatus} onChange={(e) => setAvailability(e.target.value as SupplierOfferInput["availabilityStatus"])}><option value="IN_STOCK">In stock</option><option value="OUT_OF_STOCK">Out of stock</option></select></label>
    <label className="flex gap-2 text-sm"><input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />Active offer</label>{result.error && <ApiProblem error={result.error} />}<button className={buttonClass} disabled={result.isLoading || !products.length}>Save offer</button>
  </form>;
}
export function SupplierOfferEditor() { return <ManagementGuard><OfferEditor /></ManagementGuard>; }
