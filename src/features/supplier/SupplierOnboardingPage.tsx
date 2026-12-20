import { useState } from "react";
import { Link } from "react-router";
import { useApplicationQuery, useSaveApplicationMutation } from "../../services/supplierApi";
import type { SupplierBusinessDetails } from "../../types/supplier";
import { ApiProblem, BusinessFields, SupplierLayout } from "./SupplierCommon";
import { buttonClass, emptyDetails } from "./supplierConstants";

function ApplicationForm({ initial }: { initial: SupplierBusinessDetails }) {
  const [details, setDetails] = useState(initial);
  const [save, { isLoading, error }] = useSaveApplicationMutation();
  const [saved, setSaved] = useState(false);
  return <form className="space-y-5" onSubmit={async (event) => { event.preventDefault(); setSaved(false); const submit = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") !== "draft"; try { await save({ details, submit }).unwrap(); setSaved(true); } catch { /* error is rendered below */ } }}>
    <BusinessFields value={details} onChange={setDetails} />
    {error && <ApiProblem error={error} />}{saved && <p role="status" className="text-sm text-[#086B3A]">Application saved.</p>}
    <div className="flex flex-wrap gap-3"><button className={buttonClass} disabled={isLoading} type="submit" value="submit">Submit application</button><button className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold" disabled={isLoading} type="submit" value="draft">Save draft</button></div>
  </form>;
}
export default function SupplierOnboardingPage() {
  const { data, error, isLoading, refetch, isFetching } = useApplicationQuery(undefined, { refetchOnMountOrArgChange: true });
  const missing = error && "status" in error && error.status === 404;
  return <SupplierLayout title="Become a Buildzzy365 supplier">
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      {(isLoading || isFetching) ? <p role="status">Loading application…</p> : error && !missing ? <ApiProblem error={error} retry={() => void refetch()} /> : <>
        <p className="text-sm text-slate-600">Share your business details to start selling construction materials locally.</p>
        {data && <div className="rounded-xl bg-emerald-50 p-4 text-sm"><strong>Application status: {data.status.replaceAll("_", " ")}</strong>{data.reviewNotes && <p>{data.reviewNotes}</p>}</div>}
        {(!data || data.status === "DRAFT" || data.status === "CHANGES_REQUESTED") ? <ApplicationForm key={data?.id ?? "new"} initial={data?.details ?? emptyDetails} /> : <p className="text-sm">{data.status === "REJECTED" ? "This application was not approved. Contact support for help." : data.status === "APPROVED" ? "Your application has been approved." : "Your application is being processed."}</p>}
        <Link className="inline-block text-sm font-bold text-[#086B3A] underline" to="/supplier/dashboard">View supplier dashboard</Link>
      </>}
    </div>
  </SupplierLayout>;
}
