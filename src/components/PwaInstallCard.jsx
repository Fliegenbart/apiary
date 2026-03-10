import { useEffect, useMemo, useState } from "react";
import { usePersistentState } from "../hooks/usePersistentState";

function isStandalone() {
  if (typeof window === "undefined") {
    return false;
  }

  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

export default function PwaInstallCard() {
  const [dismissed, setDismissed] = usePersistentState("apiary-pwa-dismissed", false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [standalone, setStandalone] = useState(isStandalone);

  useEffect(() => {
    const onBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };

    const onInstalled = () => {
      setStandalone(true);
      setDeferredPrompt(null);
      setDismissed(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [setDismissed]);

  const isIosSafari = useMemo(() => {
    if (typeof navigator === "undefined") {
      return false;
    }

    const ua = navigator.userAgent.toLowerCase();
    return /iphone|ipad|ipod/.test(ua) && /safari/.test(ua) && !/crios|fxios/.test(ua);
  }, []);

  if (standalone || dismissed) {
    return null;
  }

  async function handleInstall() {
    if (!deferredPrompt) {
      return;
    }

    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  }

  return (
    <section className="panel install-card">
      <div className="panel__row">
        <div className="panel__title">Installierbar wie eine echte App</div>
        <button type="button" className="ghost-button ghost-button--small" onClick={() => setDismissed(true)}>
          Später
        </button>
      </div>
      {deferredPrompt ? (
        <>
          <p>
            Apiary OS kann jetzt auf deinem Home-Bildschirm installiert werden und startet
            dann ohne Browser-Chrome.
          </p>
          <button type="button" className="primary-button" onClick={handleInstall}>
            App installieren
          </button>
        </>
      ) : isIosSafari ? (
        <>
          <p>
            In Safari auf dem iPhone: Teilen antippen und dann <strong>Zum Home-Bildschirm</strong>
            waehlen.
          </p>
          <div className="pill-row">
            <span className="status-pill">1. Teilen</span>
            <span className="status-pill">2. Zum Home-Bildschirm</span>
          </div>
        </>
      ) : (
        <p>
          Die PWA ist vorbereitet. Auf kompatiblen Geraeten erscheint hier automatisch die
          Install-Aktion.
        </p>
      )}
    </section>
  );
}
