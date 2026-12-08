import { useMemo, useState } from "react";
import { Icon } from "./ui.jsx";

const daily = [
  ["Mon", 18], ["Tue", 24], ["Wed", 15], ["Thu", 31], ["Fri", 22], ["Sat", 12], ["Sun", 19],
];
const alertTypes = [
  ["Drowsiness", 42, "#e5484d"],
  ["Phone use", 28, "#e5a23b"],
  ["Distraction", 19, "#6688dc"],
  ["Seatbelt", 11, "#30a46c"],
];
const coaches = [
  ["OK", "Omar Khaled", "High", 82, "Drowsiness", "12"],
  ["YA", "Youssef Ali", "High", 76, "Phone use", "9"],
  ["SM", "Sara Mahmoud", "Medium", 64, "Distraction", "7"],
  ["KN", "Karim Nabil", "Medium", 58, "Drowsiness", "5"],
];

function DailyChart() {
  const max = Math.max(...daily.map((d) => d[1]));
  return <div className="report-bars" role="img" aria-label="Alerts by day bar chart">
    {daily.map(([day, value]) => <div className="report-bar-col" key={day}>
      <span className="report-bar-value">{value}</span>
      <div className="report-bar-track"><i style={{ height: `${(value / max) * 100}%` }} /></div>
      <small>{day}</small>
    </div>)}
  </div>;
}

function TypeChart() {
  const total = alertTypes.reduce((sum, item) => sum + item[1], 0);
  let offset = 0;
  const segments = alertTypes.map(([name, value, color]) => {
    const start = offset;
    offset += (value / total) * 100;
    return `${color} ${start}% ${offset}%`;
  }).join(", ");
  return <div className="type-chart-wrap">
    <div className="type-donut" style={{ background: `conic-gradient(${segments})` }}>
      <div><strong>{total}</strong><small>Total alerts</small></div>
    </div>
    <div className="type-legend">{alertTypes.map(([name, value, color]) =>
      <div className="type-legend-row" key={name}><i style={{ background: color }} /><span>{name}</span><b>{value}%</b></div>
    )}</div>
  </div>;
}

export default function Reports() {
  const [period, setPeriod] = useState("Week");
  const [customDate, setCustomDate] = useState("");
  const [scheduled, setScheduled] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const rangeLabel = useMemo(() => period === "Week" ? "Oct 14 – Oct 20" : period === "Month" ? "Oct 1 – Oct 20" : customDate || "Choose a date", [period, customDate]);

  function exportCsv() {
    const rows = [
      ["Drive Guard AI - Reports", rangeLabel],
      ["Metric", "Value"],
      ["Trips", "248"], ["Distance", "3,842 km"], ["Alerts per 100 KM", "1.8"], ["Fleet Risk", "Medium"],
      [], ["Alert type", "Share"], ...alertTypes.map(([name, value]) => [name, `${value}%`]),
      [], ["Driver", "Risk", "Score", "Main alert", "Alerts"], ...coaches.map((r) => [r[1], r[2], r[3], r[4], r[5]])
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "drive-guard-report.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  return <div className="reports-page">
    <div className="reports-heading">
      <div><h2>Reports</h2><p className="muted">Fleet performance and safety insights</p></div>
      <div className="report-actions">
        <button className="btn-sm" onClick={() => setScheduleOpen((v) => !v)}><Icon n="mail" /> Schedule Email</button>
        <button className="btn-sm solid" onClick={exportCsv}><Icon n="chart" /> Export Report</button>
      </div>
    </div>

    {scheduleOpen && <div className="card schedule-panel">
      <div><b>Schedule report email</b><p className="muted">A weekly report will be prepared for your fleet team.</p></div>
      <button className="btn-sm solid" onClick={() => { setScheduled(true); setScheduleOpen(false); }}>Confirm schedule</button>
      <button className="icon-btn" aria-label="Close" onClick={() => setScheduleOpen(false)}>×</button>
    </div>}
    {scheduled && <p className="report-success"><Icon n="check" /> Weekly report schedule saved.</p>}

    <div className="reports-toolbar">
      <div className="period-tabs">{["Week", "Month", "Custom"].map((item) =>
        <button key={item} className={period === item ? "active" : ""} onClick={() => setPeriod(item)}>{item}</button>
      )}</div>
      {period === "Custom" ? <input className="report-date" type="date" value={customDate} onChange={(e) => setCustomDate(e.target.value)} /> :
        <span className="muted report-range"><Icon n="cal" /> {rangeLabel}</span>}
    </div>

    <div className="report-stat-grid">
      <article className="card report-stat"><span className="cap">Trips</span><strong>248</strong><small className="positive">↑ 12% vs previous period</small></article>
      <article className="card report-stat"><span className="cap">Distance</span><strong>3,842 <small>km</small></strong><small className="positive">↑ 8% vs previous period</small></article>
      <article className="card report-stat"><span className="cap">Alerts per 100 KM</span><strong>1.8</strong><small className="negative">↑ 0.3 vs previous period</small></article>
      <article className="card report-stat"><span className="cap">Fleet Risk</span><strong><span className="risk-pill">Medium</span></strong><small className="muted">-4 points vs previous period</small></article>
    </div>

    <div className="reports-chart-grid">
      <section className="card">
        <div className="card-h"><div><h3>Alerts by day</h3><small className="muted">Daily alerts during {period.toLowerCase()}</small></div><span className="muted">Total: 141</span></div>
        <DailyChart />
      </section>
      <section className="card">
        <div className="card-h"><div><h3>Alerts by type</h3><small className="muted">Distribution by category</small></div></div>
        <TypeChart />
      </section>
    </div>

    <section className="card">
      <div className="card-h"><div><h3>Drivers to coach</h3><small className="muted">Drivers who may benefit from additional coaching</small></div><button className="link" onClick={() => window.print()}>Print list ↗</button></div>
      <div className="scroll"><table className="coach-table">
        <thead><tr><th>DRIVER</th><th>RISK</th><th>RISK SCORE</th><th>MAIN ALERT</th><th>ALERTS</th><th></th></tr></thead>
        <tbody>{coaches.map(([initials, name, risk, score, alert, count]) =>
          <tr key={name}><td><span className="driver-cell"><i>{initials}</i><b>{name}</b></span></td>
            <td><span className={`risk-label ${risk.toLowerCase()}`}>{risk}</span></td>
            <td><span className="score-cell">{score}<span><i style={{ width: `${score}%` }} /></span></span></td>
            <td>{alert}</td><td>{count}</td><td><button className="link" onClick={() => window.alert(`Coaching details for ${name}`)}>View details ›</button></td></tr>
        )}</tbody>
      </table></div>
    </section>
    <p className="report-footnote">Report data shown is sample dashboard data.</p>
  </div>;
}
