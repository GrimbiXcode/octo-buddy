import { useState } from "react";
import { AudioSpikeTest } from "./app/AudioSpikeTest";

type Screen = "live" | "library" | "settings";

const SCREENS: { id: Screen; label: string }[] = [
  { id: "live", label: "Live-Meeting" },
  { id: "library", label: "Bibliothek" },
  { id: "settings", label: "Einstellungen" },
];

export function App(): JSX.Element {
  const [screen, setScreen] = useState<Screen>("live");

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "sans-serif" }}>
      <nav style={{ width: 200, borderRight: "1px solid #ddd", padding: 16 }}>
        <h1 style={{ fontSize: 16, marginBottom: 16 }}>Octo Buddy</h1>
        {SCREENS.map((s) => (
          <button
            key={s.id}
            onClick={() => setScreen(s.id)}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: "8px 0",
              background: "none",
              border: "none",
              fontWeight: screen === s.id ? 700 : 400,
              cursor: "pointer",
            }}
          >
            {s.label}
          </button>
        ))}
      </nav>
      <main style={{ flex: 1, padding: 24 }}>
        {screen === "live" ? (
          <AudioSpikeTest />
        ) : (
          <>
            <p>Aktueller Screen: {screen}</p>
            <p style={{ color: "#888" }}>Wird in den kommenden Meilensteinen implementiert.</p>
          </>
        )}
      </main>
    </div>
  );
}
