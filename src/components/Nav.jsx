import { Ticket } from "lucide-react";
import { C } from "../constants";

function Nav({ view, setView }) {
  const marketing = [
    { id: "home", label: "Home" },
    { id: "about", label: "About" },
    { id: "services", label: "Services" },
    { id: "portfolio", label: "Gallery" },
    { id: "contact", label: "Contact" },
  ];
  const app = [
    { id: "customer", label: "Book tickets", icon: Ticket },
  ];
  const appActive = app.some(a => a.id === view);
  return (
    <div style={{ 
      borderBottom: `1px solid ${C.border}`, 
      background: "rgba(0, 0, 0, 0.8)", 
      backdropFilter: "blur(20px)", 
      position: "sticky", 
      top: 0, 
      zIndex: 100,
      boxShadow: "0 4px 30px rgba(0, 0, 0, 0.3)"
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 40px", maxWidth: "1400px", margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, cursor: "pointer" }} onClick={() => setView("home")}>
          <img 
            src="/logo.png" 
            alt="D J EMPIRE PRODUCTION" 
            style={{ 
              height: 70, 
              width: "auto",
              objectFit: "contain"
            }}
          />
          <div style={{ 
            fontFamily: "Space Grotesk", 
            fontWeight: 700, 
            fontSize: 20, 
            letterSpacing: -1,
            background: "linear-gradient(135deg, #FFD700 0%, #FFF8DC 25%, #FFD700 50%, #DAA520 75%, #B8860B 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundSize: "200% 200%",
            animation: "goldShine 3s ease-in-out infinite"
          }}>
            D J EMPIRE
          </div>
          <style>{`
            @keyframes goldShine {
              0%, 100% { background-position: 0% 50%; }
              50% { background-position: 100% 50%; }
            }
          `}</style>
        </div>
        <div style={{ display: "flex", gap: 48, alignItems: "center" }}>
          <div style={{ display: "flex", gap: 36 }}>
            {marketing.map(m => (
              <button key={m.id} onClick={() => setView(m.id)} style={{
                background: "none", 
                border: "none", 
                cursor: "pointer", 
                fontFamily: "Montserrat", 
                fontWeight: 500, 
                fontSize: 14,
                letterSpacing: 1,
                color: view === m.id ? C.gold : C.muted, 
                padding: "8px 0",
                transition: "all 0.3s ease", 
                position: "relative",
                textTransform: "uppercase"
              }}>
                {m.label}
                {view === m.id && (
                  <div style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: "2px",
                    background: `linear-gradient(90deg, ${C.gold} 0%, ${C.blue} 100%)`,
                    borderRadius: 2
                  }} />
                )}
              </button>
            ))}
          </div>
          <div style={{ 
            display: "flex", 
            gap: 8, 
            background: "rgba(255, 255, 255, 0.03)", 
            padding: 6, 
            borderRadius: 16, 
            border: `1px solid ${appActive ? C.borderGold : C.border}`, 
            transition: "all 0.3s ease",
            backdropFilter: "blur(10px)"
          }}>
            {app.map(it => {
              const active = view === it.id;
              return (
                <button key={it.id} onClick={() => setView(it.id)} style={{
                  display: "flex", 
                  alignItems: "center", 
                  gap: 8, 
                  padding: "10px 16px", 
                  borderRadius: 12,
                  background: active ? `linear-gradient(135deg, ${C.gold} 0%, ${C.amber} 100%)` : "transparent", 
                  color: active ? "#000" : C.muted,
                  border: "none", 
                  fontFamily: "Montserrat", 
                  fontWeight: 600, 
                  fontSize: 12, 
                  cursor: "pointer",
                  letterSpacing: 0.5,
                  transition: "all 0.3s ease",
                  textTransform: "uppercase"
                }}>
                  <it.icon size={14} /> {it.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Nav;
