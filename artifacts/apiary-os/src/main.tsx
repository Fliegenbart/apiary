import { Component, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

function normalizeBrowserRoute() {
  if (typeof window === "undefined") return;

  const { pathname, search, hash } = window.location;

  if (pathname === "/index.html" || pathname.startsWith("/index.html/")) {
    const normalizedPath =
      pathname === "/index.html" ? "/" : pathname.slice("/index.html".length);

    window.history.replaceState(
      window.history.state,
      "",
      `${normalizedPath}${search}${hash}`,
    );
  }
}

function renderFatalError(message: string) {
  const root = document.getElementById("root");
  if (!root) return;

  root.innerHTML = `
    <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#fbf9f4;color:#1b1c19;font-family:Arial,sans-serif;">
      <div style="max-width:320px;border-radius:24px;padding:20px;background:#ffffff;box-shadow:0 20px 40px rgba(27,28,25,0.08);">
        <p style="margin:0 0 8px 0;font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#596156;">Startfehler</p>
        <h1 style="margin:0 0 12px 0;font-size:24px;line-height:1.2;">Die App konnte nicht starten</h1>
        <pre style="margin:0;white-space:pre-wrap;font-size:13px;line-height:1.5;color:#434843;">${message}</pre>
      </div>
    </div>
  `;
}

function FatalScreen({ message }: { message: string }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        background: "#fbf9f4",
        color: "#1b1c19",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: "320px",
          borderRadius: "24px",
          padding: "20px",
          background: "#ffffff",
          boxShadow: "0 20px 40px rgba(27,28,25,0.08)",
        }}
      >
        <p
          style={{
            margin: "0 0 8px 0",
            fontSize: "12px",
            fontWeight: 700,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "#596156",
          }}
        >
          Startfehler
        </p>
        <h1 style={{ margin: "0 0 12px 0", fontSize: "24px", lineHeight: 1.2 }}>
          Die App konnte nicht starten
        </h1>
        <pre
          style={{
            margin: 0,
            whiteSpace: "pre-wrap",
            fontSize: "13px",
            lineHeight: 1.5,
            color: "#434843",
          }}
        >
          {message}
        </pre>
      </div>
    </div>
  );
}

class RootErrorBoundary extends Component<
  { children: ReactNode },
  { message: string | null }
> {
  state = { message: null };

  static getDerivedStateFromError(error: unknown) {
    return {
      message: error instanceof Error ? error.message : "Unbekannter Fehler",
    };
  }

  componentDidCatch(error: unknown) {
    console.error("[ApiaryOS] render failed", error);
  }

  render() {
    if (this.state.message) {
      return <FatalScreen message={this.state.message} />;
    }

    return this.props.children;
  }
}

normalizeBrowserRoute();

window.addEventListener("error", (event) => {
  renderFatalError(event.error?.message || event.message || "Unbekannter Fehler");
});

window.addEventListener("unhandledrejection", (event) => {
  const reason = event.reason;
  if (reason instanceof Error) {
    renderFatalError(reason.message);
    return;
  }

  renderFatalError(typeof reason === "string" ? reason : JSON.stringify(reason));
});

try {
  createRoot(document.getElementById("root")!).render(
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>,
  );
} catch (error) {
  renderFatalError(error instanceof Error ? error.message : "Unbekannter Fehler");
  throw error;
}
