import { Link, useLocation } from "react-router";
import type { ReactNode } from "react";
import { Header } from "../../components/common/Header";
import { Footer } from "../../components/common/Footer";
import type { SupplierBusinessDetails } from "../../types/supplier";

const fields: Array<{ key: keyof SupplierBusinessDetails; label: string; required?: boolean }> = [
  { key: "businessName", label: "Business name", required: true }, { key: "shopName", label: "Shop name", required: true },
  { key: "contactName", label: "Contact name", required: true }, { key: "phone", label: "Phone", required: true },
  { key: "gstNumber", label: "GST number (optional)" }, { key: "address", label: "Business address", required: true },
  { key: "city", label: "City", required: true }, { key: "pincode", label: "PIN code", required: true },
  { key: "serviceArea", label: "Service area", required: true },
];
export function SupplierLayout({ title, children }: { title: string; children: ReactNode }) {
  return <div className="min-h-screen bg-slate-50 flex flex-col"><Header /><main className="w-full max-w-5xl mx-auto flex-1 p-4 md:p-8 space-y-5"><Link className="text-sm font-semibold text-[#086B3A]" to="/dashboard">← Customer account</Link><h1 className="text-2xl font-black text-[#1F2937]">{title}</h1>{children}</main><Footer /></div>;
}
export function BusinessFields({ value, onChange }: { value: SupplierBusinessDetails; onChange: (value: SupplierBusinessDetails) => void }) {
  return <div className="grid gap-4 sm:grid-cols-2">{fields.map(({ key, label, required }) => <label key={key} className="text-sm font-semibold text-slate-700">{label}<input className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-normal" value={value[key]} onChange={(event) => onChange({ ...value, [key]: event.target.value })} required={required} pattern={key === "pincode" ? "[1-9][0-9]{5}" : undefined} maxLength={key === "pincode" ? 6 : undefined} /></label>)}</div>;
}
export function ApiProblem({ error, retry }: { error: unknown; retry?: () => void }) {
  const location = useLocation();
  const status = error && typeof error === "object" && "status" in error ? error.status : null;
  const message = error && typeof error === "object" && "data" in error && error.data && typeof error.data === "object" && "message" in error.data && typeof error.data.message === "string" ? error.data.message : "Unable to load supplier information. Please try again.";
  return <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"><p>{status === 401 ? "Your session has expired. Please sign in again." : status === 403 ? "Access denied. You do not have permission to manage this business." : message}</p>{status === 401 ? <Link className="font-bold underline" to="/login" state={{ from: location }}>Sign in</Link> : retry && <button className="font-bold underline" onClick={retry}>Retry</button>}</div>;
}
