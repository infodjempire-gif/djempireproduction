import { useState, useEffect } from "react";
import Nav from "./components/Nav";
import HomeView from "./pages/HomeView";
import ServicesView from "./pages/ServicesView";
import AboutView from "./pages/AboutView";
import PortfolioView from "./pages/PortfolioView";
import ContactView from "./pages/ContactView";
import { CustomerView, ClientView, AdminView } from "./pages/AppViews";
import { C, fontImport, initialEvents, initialClients, uid, nowStr } from "./constants";
import ParticleBackground from "./components/ParticleBackground";
import MouseGlow from "./components/MouseGlow";
import LoadingScreen from "./components/LoadingScreen";
import CursorTrail from "./components/CursorTrail";
import FloatingShapes from "./components/FloatingShapes";

export default function App() {
  const [view, setView] = useState("home");
  const [events, setEvents] = useState(initialEvents);
  const [clients, setClients] = useState(initialClients);
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [rfidLogs, setRfidLogs] = useState([]);
  const [auditLog, setAuditLog] = useState([{ msg: "Super admin logged in", ts: nowStr() }]);
  const [loading, setLoading] = useState(false);

  const addBooking = (b) => setBookings(prev => [...prev, b]);
  const addNotification = (n) => setNotifications(prev => [...prev, n]);
  const addRfidLog = (l) => setRfidLogs(prev => [...prev, l]);
  const addAudit = (msg) => setAuditLog(prev => [...prev, { msg, ts: nowStr() }]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view]);

  if (loading) {
    return <LoadingScreen onComplete={() => setLoading(false)} />;
  }

  return (
    <div style={{ background: C.bg, minHeight: "100vh", position: "relative" }}>
      <style>{fontImport}</style>
      
      <ParticleBackground />
      <MouseGlow />
      <CursorTrail />
      <FloatingShapes />
      
      <Nav view={view} setView={setView} />
      <div style={{ maxWidth: "100%", margin: "0 auto", position: "relative", zIndex: 1 }}>
        {view === "home" && <HomeView setView={setView} />}
        {view === "about" && <AboutView setView={setView} />}
        {view === "services" && <ServicesView setView={setView} />}
        {view === "portfolio" && <PortfolioView setView={setView} />}
        {view === "contact" && <ContactView setView={setView} />}
        {view === "customer" && <CustomerView events={events} bookings={bookings} addBooking={addBooking} addNotification={addNotification} addRfidLog={addRfidLog} />}
        {view === "client" && <ClientView events={events} setEvents={setEvents} bookings={bookings} notifications={notifications} />}
        {view === "admin" && <AdminView events={events} setEvents={setEvents} clients={clients} setClients={setClients} rfidLogs={rfidLogs} addRfidLog={addRfidLog} auditLog={auditLog} addAudit={addAudit} />}
      </div>
    </div>
  );
}
