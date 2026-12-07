import { RefreshCw, X } from "lucide-react";
import Input from "@components/form-inputs/Input";

export function Dashboard2Header({ filter, loading, error, onChange, onClear, onRefresh, scope }) {
  const subtitle = scope === "super_admin" ? "Real-time overview across all companies and teams."
    : scope === "admin" ? "Real-time snapshot of your company operations and team workload."
      : "Your assigned work, deadlines and progress at a glance.";
  return (
    <section className="dashboard2-header">
      <div><h1>Dashboard Overview</h1><p>{subtitle}</p>{error ? <span className="dashboard2-error">{error}</span> : null}</div>
      <div className="dashboard2-filters">
        <label><span>From date</span><Input className="bg-white border border-slate-200" field={{ type: "date" }} value={filter.from_date || ""} onChange={(event) => onChange("from_date", event.target.value)} /></label>
        <label><span>To date</span><Input className="bg-white border border-slate-200" field={{ type: "date" }} value={filter.to_date || ""} onChange={(event) => onChange("to_date", event.target.value)} /></label>
        <button type="button" onClick={onClear} title="Clear filters" aria-label="Clear dashboard filters"><X size={17} /></button>
        <button type="button" onClick={onRefresh} title="Refresh dashboard" aria-label="Refresh dashboard"><RefreshCw className={loading ? "animate-spin" : ""} size={17} /></button>
      </div>
    </section>
  );
}
