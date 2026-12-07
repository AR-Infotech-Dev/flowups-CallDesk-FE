import { Doughnut, Line } from "react-chartjs-2";
import { ArrowRight, Building2, CalendarClock, FileText, RefreshCw, Ticket, UserPlus } from "lucide-react";

const formatDuration = (minutes) => {
  if (minutes == null) return "-";
  const sign = minutes < 0 ? "-" : "";
  const value = Math.abs(minutes);
  const days = Math.floor(value / 1440);
  const hours = Math.floor((value % 1440) / 60);
  const mins = value % 60;
  return `${sign}${days ? `${days}d ` : ""}${hours ? `${hours}h ` : ""}${mins}m`;
};

const statusTone = (value = "") => {
  const text = String(value).toLowerCase();
  if (text.includes("high") || text.includes("expired") || text.includes("breach")) return "red";
  if (text.includes("medium") || text.includes("progress")) return "amber";
  return "green";
};

function Card({ title, action = "", badge = "", className = "", children }) {
  return (
    <article className={`d2-card ${className}`}>
      <header className="d2-card-head">
        <div><h2>{title}</h2>{badge ? <span className="d2-count-badge">{badge}</span> : null}</div>
        {action ? <button type="button">{action}<ArrowRight size={13} /></button> : null}
      </header>
      {children}
    </article>
  );
}

function TicketQueue({ items, scope, onOpen }) {
  return (
    <Card title={scope === "employee" ? "My Ticket Queue" : "Live Ticket Queue"} badge={`${items.length} Open`} action="View all tickets" className="d2-queue">
      <div className="d2-table-shell">
        <table className="d2-ticket-table">
          <thead><tr>{scope === "super_admin" ? <th>Company</th> : null}<th>Ticket ID</th><th>Subject</th><th>Priority</th><th>Assignee</th><th>Age</th><th>Status</th><th>SLA</th></tr></thead>
          <tbody>{items.length ? items.map((item) => (
            <tr key={item.id} onClick={onOpen}>
              {scope === "super_admin" ? <td title={item.company}>{item.company}</td> : null}
              <td className="d2-ticket-no">{item.ticketNo}</td><td title={item.subject}>{item.subject}</td>
              <td><span className={`d2-tag ${statusTone(item.priority)}`}>{item.priority}</span></td><td>{item.assignee}</td>
              <td>{formatDuration(item.ageMinutes)}</td><td><span className={`d2-tag ${statusTone(item.status)}`}>{item.status}</span></td>
              <td className={item.slaMinutes < 0 ? "d2-danger-text" : "d2-success-text"}>{formatDuration(item.slaMinutes)}</td>
            </tr>
          )) : <tr><td className="d2-empty" colSpan={8}>No active tickets in this date range.</td></tr>}</tbody>
        </table>
      </div>
      <footer className="d2-table-footer"><span>Showing 1 to {items.length} entries</span><div><button>‹</button><button className="active">1</button><button>2</button><button>3</button><button>›</button></div></footer>
    </Card>
  );
}

function Attention({ items, onOpen }) {
  return <Card title="Needs Attention" action="View all" className="d2-attention"><div className="d2-attention-list">{items.map((item) => <button type="button" key={item.key} onClick={onOpen}><i className={item.tone}>!</i><span><b>{item.label}</b><small>{item.key === "due" ? `${item.value} tickets due today` : "Requires review"}</small></span><strong>{item.value}</strong></button>)}</div></Card>;
}

function TeamWorkload({ items, scope }) {
  return <Card title={scope === "employee" ? "My Workload" : "Team Workload"} action="View all" className="d2-team"><div className="d2-team-head"><span>Member</span><span>Open</span><span>In Progress</span><span>Overdue</span></div><div className="d2-team-list">{items.length ? items.map((item) => <div key={item.id}><i>{item.name?.[0] || "U"}</i><b title={item.name}>{item.name}</b><span>{item.open}</span><span>{item.inProgress}</span><em>{item.overdue}</em></div>) : <p className="d2-empty">No workload data.</p>}</div><footer><b>Total</b><span>{items.reduce((sum, item) => sum + item.open, 0)}</span><span>{items.reduce((sum, item) => sum + item.inProgress, 0)}</span><em>{items.reduce((sum, item) => sum + item.overdue, 0)}</em></footer></Card>;
}

function Trend({ items }) {
  const data = { labels: items.map((item) => item.label), datasets: [{ label: "Open", data: items.map((item) => item.value), borderColor: "#1473e6", backgroundColor: "rgba(20,115,230,.12)", pointBackgroundColor: "#1473e6", pointRadius: 3, fill: true, tension: .25 }] };
  return <Card title="Ticket Trend" action="View Report" className="d2-small-card"><div className="d2-legend"><span className="blue">Open</span><span className="sky">In Progress</span><span className="green">Resolved</span></div><div className="d2-chart"><Line data={data} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false }, ticks: { font: { size: 9 } } }, y: { beginAtZero: true, ticks: { font: { size: 9 } } } } }} /></div></Card>;
}

function AmcHealth({ items }) {
  const total = items.reduce((sum, item) => sum + Number(item.value || 0), 0);
  const data = { labels: items.map((item) => item.label), datasets: [{ data: items.map((item) => item.value), backgroundColor: items.map((item) => item.color), borderColor: "#fff", borderWidth: 1 }] };
  return <Card title="AMC Health" action="View Report" className="d2-small-card"><div className="d2-amc"><div className="d2-donut"><Doughnut data={data} options={{ responsive: true, maintainAspectRatio: false, cutout: "66%", plugins: { legend: { display: false } } }} /><strong>{total}<small>Total</small></strong></div><ul>{items.map((item) => <li key={item.label}><i style={{ background: item.color }} /><span>{item.label}</span><b>{item.value}</b></li>)}</ul></div><footer className="d2-utilization"><span>AMC Utilization</span><b>{total ? Math.round((Number(items[0]?.value || 0) / total) * 100) : 0}%</b></footer></Card>;
}

function RenewalList({ items, onRenew }) {
  return <Card title="Upcoming Renewals" action="View all" className="d2-small-card"><div className="d2-simple-list">{items.slice(0, 5).map((item) => <button type="button" key={item.id} onClick={() => onRenew(item)}><span><b>{item.customer}</b><small>{item.amcEndDate ? String(item.amcEndDate).slice(0, 10) : "AMC renewal"}</small></span><em className={item.daysLeft <= 7 ? "red" : "green"}>{item.daysLeft < 0 ? `${Math.abs(item.daysLeft)} days ago` : `${item.daysLeft} days`}</em></button>)}</div></Card>;
}

function ProductList({ items, onOpen }) {
  return <Card title="Product Expiry" action="View all" className="d2-small-card"><div className="d2-simple-list">{items.slice(0, 5).map((item, index) => <button type="button" key={`${item.customer_id}-${index}`} onClick={onOpen}><span><b>{item.product_name || "Product"}</b><small>{item.customer_name}</small></span><em className={item.days_left <= 7 ? "red" : "amber"}>{item.days_left < 0 ? `${Math.abs(item.days_left)} days expired` : `Expiring in ${item.days_left} days`}</em></button>)}</div></Card>;
}

function Activity({ items }) {
  return <Card title="Recent Activity" action="View all" className="d2-activity"><div className="d2-activity-grid">{items.map((item) => <div key={item.id}><i /><span><b>{item.title}</b><small>{item.meta}</small></span></div>)}</div></Card>;
}

function QuickActions({ scope, onNavigate }) {
  const actions = [
    ...(scope === "super_admin" ? [{ label: "Add Company", icon: Building2, path: "/companies" }] : []),
    ...(scope !== "employee" ? [{ label: "Invite User", icon: UserPlus, path: "/users" }] : []),
    { label: "Create Ticket", icon: Ticket, path: "/tickets" }, { label: "Renew AMC", icon: RefreshCw, path: "/amc-management" }, { label: "Reports", icon: FileText, path: "/reports/performance" },
  ];
  return <Card title="Quick Actions" className="d2-actions"><div>{actions.map(({ label, icon: Icon, path }) => <button type="button" key={label} onClick={() => onNavigate(path)}><Icon /><span>{label}</span></button>)}</div></Card>;
}

export function Dashboard2Panels({ data, scope, onNavigate, onRenew }) {
  return <section className="d2-grid">
    <TicketQueue items={data.liveTickets} scope={scope} onOpen={() => onNavigate("/tickets")} />
    <Attention items={data.attention} onOpen={() => onNavigate("/tickets")} />
    <TeamWorkload items={data.teamWorkload} scope={scope} />
    <Trend items={data.charts?.ticketTrend || []} />
    <AmcHealth items={data.charts?.amcHealth || []} />
    <RenewalList items={data.renewals || []} onRenew={onRenew} />
    <ProductList items={data.productExpiry || []} onOpen={() => onNavigate("/dashboard/product-expiry")} />
    <Activity items={data.recentActivity || []} />
    <QuickActions scope={scope} onNavigate={onNavigate} />
  </section>;
}
