import { ArcElement, CategoryScale, Chart as ChartJS, Filler, LinearScale, LineElement, PointElement, Tooltip } from "chart.js";
import { useNavigate } from "react-router-dom";
import { Dashboard2Header } from "./components/Dashboard2Header";
import { Dashboard2Panels } from "./components/Dashboard2Panels";
import { Dashboard2Stats } from "./components/Dashboard2Stats";
import { useDashboard2 } from "./hooks/useDashboard2";
import "./dashboard2.css";

ChartJS.register(ArcElement, CategoryScale, Filler, LinearScale, LineElement, PointElement, Tooltip);

export default function Dashboard2() {
  const navigate = useNavigate();
  const { data, filter, loading, error, load, setFilterValue, clearFilter } = useDashboard2();
  const renew = (item) => navigate("/customers", { state: { openCustomer: { customer_id: item.id, getBackTo: "/dashboard-2", action: "amc_expiry" } } });
  return <main className="dashboard2-page" aria-busy={loading}>
    <Dashboard2Header filter={filter} loading={loading} error={error} scope={data.scope} onChange={setFilterValue} onClear={clearFilter} onRefresh={load} />
    <Dashboard2Stats items={data.summary} />
    <Dashboard2Panels data={data} scope={data.scope} onNavigate={navigate} onRenew={renew} />
  </main>;
}
