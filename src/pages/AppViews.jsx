import { useState } from "react";
import { Smartphone, BadgeCheck, CreditCard, Radio, Download, ChevronRight, History, CheckCircle2, LayoutDashboard, FileSpreadsheet, ShieldCheck, QrCode, Clock, TrendingUp, Users, FileText, LogOut, LogIn, AlertCircle, Plus, Trash2 } from "lucide-react";
import { Panel, Badge, Btn } from "../components/SharedComponents";
import { C, uid, nowStr, fmtINR } from "../constants";
import * as XLSX from "xlsx";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from "recharts";

function pseudoQR(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const cells = [];
  for (let i = 0; i < 121; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    cells.push((h >>> 16) % 3 === 0);
  }
  return cells;
}

function QRBlock({ seed, size = 132 }) {
  const cells = pseudoQR(seed);
  const n = 11;
  const cell = size / n;
  return (
    <svg width={size} height={size} style={{ background: "#1a1a3a", borderRadius: 12, boxShadow: "0 8px 32px rgba(0, 245, 255, 0.3)" }}>
      {cells.map((on, i) => {
        const x = (i % n) * cell, y = Math.floor(i / n) * cell;
        const corner = (x < cell * 3 && y < cell * 3) || (x > size - cell * 4 && y < cell * 3) || (x < cell * 3 && y > size - cell * 4);
        return (on || corner) ? <rect key={i} x={x} y={y} width={cell} height={cell} fill="#00f5ff" /> : null;
      })}
    </svg>
  );
}

function downloadBlob(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

const inputStyle = {
  width: "100%", padding: "12px 16px", borderRadius: 10, border: `1px solid ${C.border}`,
  background: "rgba(255, 255, 255, 0.05)", color: C.text, fontFamily: "Inter", fontSize: 14,
  outline: "none", transition: "all 0.3s ease"
};

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontFamily: "Inter", fontSize: 13, color: C.muted, marginBottom: 6, fontWeight: 500 }}>{label}</div>
      {children}
    </div>
  );
}

function Row({ label, value, bold }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Inter", fontSize: bold ? 15 : 13.5, fontWeight: bold ? 600 : 400, color: bold ? C.text : C.muted, padding: "5px 0" }}>
      <span>{label}</span><span style={{ color: bold ? C.cyan : C.text }}>{value}</span>
    </div>
  );
}

function CustomerView({ events, bookings, addBooking, addNotification, addRfidLog }) {
  return (
    <div style={{ padding: "100px 40px", maxWidth: "1200px", margin: "0 auto", textAlign: "center" }}>
      <Panel style={{ padding: "80px 40px", maxWidth: "600px", margin: "0 auto" }}>
        <div style={{ fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 48, color: C.text, marginBottom: 20 }}>
          Coming Soon
        </div>
        <p style={{ fontFamily: "Inter", fontSize: 18, color: C.muted, lineHeight: 1.8 }}>
          Our ticket booking platform is under development. Stay tuned for an amazing experience!
        </p>
      </Panel>
    </div>
  );
}

function ClientView({ events, setEvents, bookings, notifications }) {
  const [tab, setTab] = useState("events");
  const [staff, setStaff] = useState([{ id: uid(), name: "Riya Shah", role: "Event manager" }, { id: uid(), name: "Karan Patel", role: "Gate operator" }]);
  const [newStaffName, setNewStaffName] = useState("");

  const updateCategory = (evId, catId, field, value) => {
    setEvents(events.map(e => e.id !== evId ? e : {
      ...e, categories: e.categories.map(c => c.id !== catId ? c : { ...c, [field]: Number(value) })
    }));
  };

  const revenueByEvent = events.map(e => ({
    name: e.name.split(" ").slice(0, 2).join(" "),
    revenue: bookings.filter(b => b.eventId === e.id).reduce((s, b) => s + b.amount, 0),
    tickets: bookings.filter(b => b.eventId === e.id).reduce((s, b) => s + b.qty, 0),
  }));

  const exportBookings = () => {
    const rows = bookings.map(b => ({
      "Ticket ID": b.id, "Event": b.eventName, "Category": b.category, "Quantity": b.qty,
      "Amount": b.amount, "Mobile": b.mobile, "Aadhaar Verified": b.aadhaarVerified ? "Yes" : "No",
      "RFID Tag": b.rfidTag, "Status": b.status, "Booked At": b.bookedAt
    }));
    XLSX.writeFile(XLSX.utils.json_to_sheet(rows), "bookings_export.xlsx");
  };

  return (
    <div style={{ padding: "28px", maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 22, flexWrap: "wrap" }}>
        <Btn tone={tab === "events" ? "gold" : "ghost"} icon={LayoutDashboard} onClick={() => setTab("events")}>Events</Btn>
        <Btn tone={tab === "bookings" ? "gold" : "ghost"} icon={FileSpreadsheet} onClick={() => setTab("bookings")}>Bookings ({bookings.length})</Btn>
        <Btn tone={tab === "analytics" ? "gold" : "ghost"} icon={BarChart} onClick={() => setTab("analytics")}>Analytics</Btn>
        <Btn tone={tab === "staff" ? "gold" : "ghost"} icon={Users} onClick={() => setTab("staff")}>Staff ({staff.length})</Btn>
      </div>

      {tab === "events" && (
        <div style={{ display: "grid", gap: 16 }}>
          {events.map(e => (
            <Panel key={e.id}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 16 }}>
                <div>
                  <Badge tone={e.status === "Approved" ? "green" : "amber"}>{e.status}</Badge>
                  <div style={{ fontFamily: "Space Grotesk", fontWeight: 600, fontSize: 17, color: C.text, marginTop: 8 }}>{e.name}</div>
                  <div style={{ fontFamily: "Inter", fontSize: 13, color: C.muted, marginTop: 4 }}>{e.date} &middot; {e.venue}</div>
                </div>
                <Badge tone="gold">{e.capacity} seats</Badge>
              </div>
              <div style={{ display: "grid", gap: 12 }}>
                {e.categories.map(cat => (
                  <div key={cat.id} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 12, alignItems: "center", padding: "12px", background: C.panel2, borderRadius: 8 }}>
                    <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 13, color: C.text }}>{cat.name}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontFamily: "Inter", fontSize: 12, color: C.muted }}>Price:</span>
                      <input type="number" style={{ width: 80, padding: "6px 10px", borderRadius: 6, border: `1px solid ${C.border}`, background: "rgba(255,255,255,0.05)", color: C.text, fontSize: 13 }} value={cat.price} onChange={ev => updateCategory(e.id, cat.id, "price", ev.target.value)} />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontFamily: "Inter", fontSize: 12, color: C.muted }}>Seats:</span>
                      <input type="number" style={{ width: 80, padding: "6px 10px", borderRadius: 6, border: `1px solid ${C.border}`, background: "rgba(255,255,255,0.05)", color: C.text, fontSize: 13 }} value={cat.seats} onChange={ev => updateCategory(e.id, cat.id, "seats", ev.target.value)} />
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          ))}
        </div>
      )}

      {tab === "bookings" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontFamily: "Space Grotesk", fontWeight: 600, fontSize: 18, color: C.text }}>All bookings</div>
            <Btn icon={FileText} onClick={exportBookings}>Export to Excel</Btn>
          </div>
          <Panel style={{ padding: 0, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Inter", fontSize: 13 }}>
              <thead>
                <tr style={{ background: C.panel2, textAlign: "left" }}>
                  {["Ticket ID", "Event", "Category", "Qty", "Amount", "Mobile", "RFID", "Status", "Booked At"].map(h => <th key={h} style={{ padding: "12px 16px", color: C.muted, fontWeight: 500, fontSize: 12 }}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 && <tr><td colSpan={9} style={{ padding: 24, color: C.faint, textAlign: "center" }}>No bookings yet.</td></tr>}
                {bookings.map((b, i) => (
                  <tr key={i} style={{ borderTop: `1px solid ${C.border}` }}>
                    <td style={{ padding: "12px 16px", fontFamily: "JetBrains Mono", fontSize: 11, color: C.faint }}>{b.id}</td>
                    <td style={{ padding: "12px 16px", color: C.text }}>{b.eventName}</td>
                    <td style={{ padding: "12px 16px", color: C.muted }}>{b.category}</td>
                    <td style={{ padding: "12px 16px", color: C.text }}>{b.qty}</td>
                    <td style={{ padding: "12px 16px", color: C.text }}>{fmtINR(b.amount)}</td>
                    <td style={{ padding: "12px 16px", color: C.muted }}>{b.mobile}</td>
                    <td style={{ padding: "12px 16px", fontFamily: "JetBrains Mono", fontSize: 11, color: C.faint }}>{b.rfidTag}</td>
                    <td style={{ padding: "12px 16px" }}><Badge tone="gold">{b.status}</Badge></td>
                    <td style={{ padding: "12px 16px", color: C.faint, fontSize: 12 }}>{b.bookedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        </div>
      )}

      {tab === "analytics" && (
        <div style={{ display: "grid", gap: 20 }}>
          <Panel>
            <div style={{ fontFamily: "Space Grotesk", fontWeight: 600, fontSize: 18, color: C.text, marginBottom: 20 }}>Revenue by event</div>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={revenueByEvent}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                <XAxis dataKey="name" stroke={C.muted} tick={{ fill: C.muted }} />
                <YAxis stroke={C.muted} tick={{ fill: C.muted }} />
                <Tooltip contentStyle={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8 }} />
                <Bar dataKey="revenue" fill={C.gold} />
              </BarChart>
            </ResponsiveContainer>
          </Panel>
          <Panel>
            <div style={{ fontFamily: "Space Grotesk", fontWeight: 600, fontSize: 18, color: C.text, marginBottom: 20 }}>Tickets sold over time</div>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={revenueByEvent}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                <XAxis dataKey="name" stroke={C.muted} tick={{ fill: C.muted }} />
                <YAxis stroke={C.muted} tick={{ fill: C.muted }} />
                <Tooltip contentStyle={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8 }} />
                <Line type="monotone" dataKey="tickets" stroke={C.purple} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Panel>
        </div>
      )}

      {tab === "staff" && (
        <div>
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            <input style={{ ...inputStyle, flex: 1 }} placeholder="Staff name" value={newStaffName} onChange={e => setNewStaffName(e.target.value)} />
            <Btn icon={Plus} onClick={() => newStaffName && setStaff([...staff, { id: uid(), name: newStaffName, role: "Staff" }])}>Add</Btn>
          </div>
          <div style={{ display: "grid", gap: 12 }}>
            {staff.map(s => (
              <Panel key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontFamily: "Space Grotesk", fontWeight: 600, fontSize: 15, color: C.text }}>{s.name}</div>
                  <div style={{ fontFamily: "Inter", fontSize: 12, color: C.muted }}>{s.role}</div>
                </div>
                <Btn tone="ghost" icon={Trash2} onClick={() => setStaff(staff.filter(x => x.id !== s.id))}>Remove</Btn>
              </Panel>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AdminView({ events, setEvents, clients, setClients, rfidLogs, addRfidLog, auditLog, addAudit }) {
  const [tab, setTab] = useState("overview");
  const totalRevenue = clients.reduce((s, c) => s + c.revenue, 0);
  const totalCommission = clients.reduce((s, c) => s + c.revenue * (c.commission / 100), 0);

  return (
    <div style={{ padding: "28px", maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 22, flexWrap: "wrap" }}>
        <Btn tone={tab === "overview" ? "gold" : "ghost"} icon={LayoutDashboard} onClick={() => setTab("overview")}>Overview</Btn>
        <Btn tone={tab === "events" ? "gold" : "ghost"} icon={LayoutDashboard} onClick={() => setTab("events")}>Events</Btn>
        <Btn tone={tab === "clients" ? "gold" : "ghost"} icon={Users} onClick={() => setTab("clients")}>Clients</Btn>
        <Btn tone={tab === "rfid" ? "gold" : "ghost"} icon={QrCode} onClick={() => setTab("rfid")}>RFID logs</Btn>
        <Btn tone={tab === "security" ? "gold" : "ghost"} icon={ShieldCheck} onClick={() => setTab("security")}>Security</Btn>
      </div>

      {tab === "overview" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
          <Panel>
            <div style={{ fontFamily: "Inter", fontSize: 13, color: C.muted, marginBottom: 8 }}>Total Revenue</div>
            <div style={{ fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 28, color: C.gold }}>{fmtINR(totalRevenue)}</div>
          </Panel>
          <Panel>
            <div style={{ fontFamily: "Inter", fontSize: 13, color: C.muted, marginBottom: 8 }}>Platform Commission</div>
            <div style={{ fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 28, color: C.purple }}>{fmtINR(totalCommission)}</div>
          </Panel>
          <Panel>
            <div style={{ fontFamily: "Inter", fontSize: 13, color: C.muted, marginBottom: 8 }}>Active Events</div>
            <div style={{ fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 28, color: C.green }}>{events.filter(e => e.status === "Approved").length}</div>
          </Panel>
          <Panel>
            <div style={{ fontFamily: "Inter", fontSize: 13, color: C.muted, marginBottom: 8 }}>Total Clients</div>
            <div style={{ fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 28, color: C.orange }}>{clients.length}</div>
          </Panel>
        </div>
      )}

      {tab === "events" && (
        <div style={{ display: "grid", gap: 16 }}>
          {events.map(e => (
            <Panel key={e.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontFamily: "Space Grotesk", fontWeight: 600, fontSize: 16, color: C.text }}>{e.name}</div>
                <div style={{ fontFamily: "Inter", fontSize: 13, color: C.muted }}>{e.date} &middot; {e.venue}</div>
              </div>
              <Badge tone={e.status === "Approved" ? "green" : "amber"}>{e.status}</Badge>
            </Panel>
          ))}
        </div>
      )}

      {tab === "clients" && (
        <div style={{ display: "grid", gap: 16 }}>
          {clients.map(c => (
            <Panel key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontFamily: "Space Grotesk", fontWeight: 600, fontSize: 16, color: C.text }}>{c.name}</div>
                <div style={{ fontFamily: "Inter", fontSize: 13, color: C.muted }}>Commission: {c.commission}%</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 18, color: C.gold }}>{fmtINR(c.revenue)}</div>
                <div style={{ fontFamily: "Inter", fontSize: 12, color: C.muted }}>Revenue</div>
              </div>
            </Panel>
          ))}
        </div>
      )}

      {tab === "rfid" && (
        <div>
          <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
            {events.filter(e => e.status === "Approved").map(e => (
              <Btn key={e.id} icon={Radio} onClick={() => addRfidLog({ tagId: "RFID_" + Math.random().toString(36).slice(2, 7).toUpperCase(), customerName: "Guest #" + Math.floor(Math.random() * 900 + 100), eventId: e.id, gate: "Gate " + (Math.random() > 0.5 ? "A" : "B"), type: "Entry", ts: nowStr() })}>
                Simulate tap &mdash; {e.name.split(" ").slice(0, 2).join(" ")}
              </Btn>
            ))}
          </div>
          <Panel style={{ padding: 0, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Inter", fontSize: 14 }}>
              <thead>
                <tr style={{ background: C.panel2, textAlign: "left" }}>
                  {["Tag ID", "Guest", "Gate", "Type", "Time"].map(h => <th key={h} style={{ padding: "12px 16px", color: C.muted, fontWeight: 500, fontSize: 12 }}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {rfidLogs.length === 0 && <tr><td colSpan={5} style={{ padding: 24, color: C.faint, textAlign: "center" }}>No entries logged yet.</td></tr>}
                {rfidLogs.slice().reverse().map((l, i) => (
                  <tr key={i} style={{ borderTop: `1px solid ${C.border}` }}>
                    <td style={{ padding: "12px 16px", fontFamily: "JetBrains Mono", fontSize: 12, color: C.faint }}>{l.tagId}</td>
                    <td style={{ padding: "12px 16px", color: C.text }}>{l.customerName}</td>
                    <td style={{ padding: "12px 16px", color: C.muted }}>{l.gate}</td>
                    <td style={{ padding: "12px 16px" }}><Badge tone="gold">{l.type}</Badge></td>
                    <td style={{ padding: "12px 16px", color: C.faint, fontSize: 12 }}>{l.ts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        </div>
      )}

      {tab === "security" && (
        <div style={{ display: "grid", gap: 8 }}>
          {auditLog.slice().reverse().map((a, i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "center", background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: "12px 16px" }}>
              <ShieldCheck size={16} color={C.gold} />
              <span style={{ fontFamily: "Inter", fontSize: 14, color: C.text, flex: 1 }}>{a.msg}</span>
              <span style={{ fontFamily: "JetBrains Mono", fontSize: 12, color: C.faint }}>{a.ts}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export { CustomerView, ClientView, AdminView };
