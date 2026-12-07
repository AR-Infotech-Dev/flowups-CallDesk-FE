import { AlertTriangle, Building2, CalendarClock, CircleCheckBig, Clock3, ShieldCheck, Ticket, Users } from "lucide-react";

const icons = { companies: Building2, users: Users, open: Ticket, high: AlertTriangle, due: CalendarClock, progress: Clock3, amc: ShieldCheck, risk: AlertTriangle, resolved: CircleCheckBig, followups: CalendarClock };

export function Dashboard2Stats({ items = [] }) {
  return <section className="dashboard2-stats">{items.map((item) => {
    const Icon = icons[item.key] || Ticket;
    return <article key={item.key} className={`dashboard2-stat dashboard2-tone-${item.tone}`}><span className="dashboard2-stat-icon"><Icon size={20} /></span><div><small>{item.label}</small><strong>{item.value ?? 0}</strong><em>{item.key === "risk" ? "Needs attention" : "Current scope"}</em></div></article>;
  })}</section>;
}
