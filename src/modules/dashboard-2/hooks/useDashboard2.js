import { useCallback, useEffect, useState } from "react";
import { getDashboard2 } from "../data/dashboard2.service";

const EMPTY_DATA = {
  role: "employee", scope: "employee", summary: [], liveTickets: [], teamWorkload: [], attention: [],
  charts: { ticketTrend: [], amcHealth: [] }, renewals: [], productExpiry: [], recentActivity: [],
};

export function useDashboard2() {
  const [data, setData] = useState(EMPTY_DATA);
  const [filter, setFilter] = useState({ from_date: null, to_date: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const response = await getDashboard2(filter);
    if (response?.success) setData({ ...EMPTY_DATA, ...(response.data || {}) });
    else setError(response?.message || "Unable to load Dashboard 2");
    setLoading(false);
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const setFilterValue = (name, value) => setFilter((current) => ({ ...current, [name]: value || null }));
  const clearFilter = () => setFilter({ from_date: null, to_date: null });

  return { data, filter, loading, error, load, setFilterValue, clearFilter };
}
