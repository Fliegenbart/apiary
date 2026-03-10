import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import AuthScreen from "./components/AuthScreen";
import BottomNav from "./components/BottomNav";
import ModalSheet from "./components/ModalSheet";
import PwaInstallCard from "./components/PwaInstallCard";
import { TextAreaField, TextField, SelectField } from "./components/forms";
import {
  COMMUNITY_FEED,
  EXCHANGE_ITEMS,
  HONEY_CUSTOMERS,
  MENTORS,
  NECTAR_CALENDAR,
  ONBOARDING_STEPS,
  QUEEN_COLORS,
  TIPS,
  WEATHER,
  YEAR_TASKS,
  ACHIEVEMENTS,
} from "./data/demoData";
import { usePersistentState } from "./hooks/usePersistentState";
import {
  acceptInvite,
  createCameraAnalysis,
  createHive,
  createHiveNote,
  createHiveTreatment,
  createInviteLink,
  createVoiceNote,
  deleteAccount,
  fetchBootstrap,
  fetchInvite,
  inviteHiveMember,
  loginUser,
  logoutUser,
  registerUser,
  toggleUrbanCheckRequest,
} from "./lib/api";
import {
  captureInspectionPhoto,
  discardNativeVoiceRecording,
  startNativeVoiceRecording,
  stopNativeVoiceRecording,
} from "./lib/native";
import BusinessScreen from "./screens/BusinessScreen";
import CommunityScreen from "./screens/CommunityScreen";
import ConditionsScreen from "./screens/ConditionsScreen";
import DashboardScreen from "./screens/DashboardScreen";
import HiveDetailScreen from "./screens/HiveDetailScreen";
import LearnScreen from "./screens/LearnScreen";
import PlannerScreen from "./screens/PlannerScreen";
import { BeeIcon, BellIcon, MoonIcon, PlusIcon, SunIcon } from "./components/Icons";
import { currentMonthIndex, formatDuration, todayLocal } from "./utils/date";

const SCREEN_PATHS = {
  dashboard: "/",
  planner: "/planner",
  conditions: "/conditions",
  learn: "/learn",
  community: "/community",
  business: "/business",
};

const PATH_TO_SCREEN = Object.fromEntries(
  Object.entries(SCREEN_PATHS).map(([screen, path]) => [path, screen]),
);

const defaultHiveForm = {
  name: "",
  location: "",
  frames: "10",
  strength: "mittel",
  queenName: "",
  queenYear: String(new Date().getFullYear()),
  queenColor: "gruen",
  queenOrigin: "",
};

const defaultNoteForm = {
  type: "inspection",
  text: "",
};

const defaultTreatmentForm = {
  type: "Ameisensaeure",
  method: "",
  date: todayLocal(),
  dose: "",
  notes: "",
};

const defaultAuthForm = {
  name: "",
  email: "",
  password: "",
};

const defaultInviteForm = {
  hiveId: "",
  email: "",
  role: "viewer",
};

const defaultLinkForm = {
  hiveId: "",
  email: "",
  role: "viewer",
};

const defaultDeleteAccountForm = {
  password: "",
  confirmation: "",
};

function clampMonth(value, fallback) {
  if (!Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(Math.max(value, 0), 11);
}

function AppHeader({ detailMode, hive, activeScreen, theme, onToggleTheme }) {
  const labels = {
    dashboard: "Voelker",
    planner: "Behandlungsplan",
    conditions: "Wetter",
    learn: "Lernen",
    community: "Kiez",
    business: "Honig",
  };

  return (
    <header className="app-header">
      <div className="app-header__brand">
        {detailMode ? (
          <>
            <p className="eyebrow">Volk im Fokus</p>
            <h1>{hive?.name}</h1>
          </>
        ) : (
          <>
            <h1>
              <BeeIcon size={22} />
              Apiary OS
            </h1>
            <p>{labels[activeScreen]}</p>
          </>
        )}
      </div>
      <div className="app-header__actions">
        <button type="button" className="icon-button" onClick={onToggleTheme} aria-label="Theme wechseln">
          {theme === "dark" ? <SunIcon size={15} /> : <MoonIcon size={15} />}
        </button>
        <button type="button" className="icon-button" aria-label="Benachrichtigungen">
          <BellIcon size={15} />
        </button>
      </div>
    </header>
  );
}

function Onboarding({ onFinish }) {
  const [step, setStep] = useState(0);
  const current = ONBOARDING_STEPS[step];

  return (
    <div className="onboarding-shell">
      <div className="onboarding-card">
        <div className="onboarding-card__logo">
          <BeeIcon size={34} />
        </div>
        <p className="eyebrow">Willkommen</p>
        <h2>{current.title}</h2>
        <p>{current.text}</p>
        <div className="onboarding-dots">
          {ONBOARDING_STEPS.map((item, index) => (
            <span key={item.title} className={index === step ? "is-active" : ""} />
          ))}
        </div>
        <div className="onboarding-actions">
          {step > 0 ? (
            <button type="button" className="secondary-button" onClick={() => setStep((value) => value - 1)}>
              Zurueck
            </button>
          ) : null}
          {step < ONBOARDING_STEPS.length - 1 ? (
            <button type="button" className="primary-button" onClick={() => setStep((value) => value + 1)}>
              Weiter
            </button>
          ) : (
            <button type="button" className="primary-button" onClick={onFinish}>
              App starten
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const month = currentMonthIndex();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [theme, setTheme] = usePersistentState("apiary-theme", "dark");
  const [hasOnboarded, setHasOnboarded] = usePersistentState("apiary-onboarded", false);
  const [sessionToken, setSessionToken] = usePersistentState("apiary-session-token", "");
  const [currentUser, setCurrentUser] = usePersistentState("apiary-current-user", null);
  const [hives, setHives] = useState([]);
  const [urbanChecks, setUrbanChecks] = useState([]);
  const [cameraInsightByHive, setCameraInsightByHive] = useState({});
  const [apiState, setApiState] = useState({
    loading: false,
    online: true,
    message: "",
  });
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState(defaultAuthForm);
  const [authState, setAuthState] = useState({
    loading: false,
    error: "",
  });
  const [inviteForm, setInviteForm] = useState(defaultInviteForm);
  const [linkForm, setLinkForm] = useState(defaultLinkForm);
  const [memberMessage, setMemberMessage] = useState("");
  const [latestInvite, setLatestInvite] = useState(null);
  const [invitePreview, setInvitePreview] = useState(null);
  const [deleteAccountForm, setDeleteAccountForm] = useState(defaultDeleteAccountForm);
  const [deleteAccountState, setDeleteAccountState] = useState({
    loading: false,
    error: "",
  });
  const [voiceCaptureError, setVoiceCaptureError] = useState("");
  const [cameraCaptureError, setCameraCaptureError] = useState("");
  const [nativeRecordingPreviewByHive, setNativeRecordingPreviewByHive] = useState({});
  const [cameraCapturePreviewByHive, setCameraCapturePreviewByHive] = useState({});
  const [modal, setModal] = useState(null);
  const [hiveForm, setHiveForm] = useState(defaultHiveForm);
  const [noteForm, setNoteForm] = useState(defaultNoteForm);
  const [treatmentForm, setTreatmentForm] = useState(defaultTreatmentForm);
  const [recording, setRecording] = useState({ active: false, seconds: 0, hiveId: null });
  const [cameraBusyHiveId, setCameraBusyHiveId] = useState(null);
  const recordingIntervalRef = useRef(null);
  const cameraTimeoutRef = useRef(null);
  const nativeRecordingPreviewRef = useRef({});

  const path = location.pathname === "" ? "/" : location.pathname;
  const inviteMatch = path.match(/^\/invite\/([^/]+)$/);
  const detailMatch = path.match(/^\/hives\/([^/]+)$/);
  const detailMode = Boolean(detailMatch);
  const activeScreen = detailMode ? "detail" : PATH_TO_SCREEN[path] || "dashboard";
  const inviteToken = inviteMatch ? decodeURIComponent(inviteMatch[1]) : null;
  const activeHiveId = detailMatch ? decodeURIComponent(detailMatch[1]) : null;
  const activeHive = activeHiveId
    ? hives.find((hive) => hive.id === activeHiveId) ?? null
    : null;
  const detailTab = detailMode ? searchParams.get("tab") || "log" : "log";
  const communityTab = activeScreen === "community" ? searchParams.get("tab") || "feed" : "feed";
  const businessTab = activeScreen === "business" ? searchParams.get("tab") || "overview" : "overview";
  const learnMonth =
    activeScreen === "learn"
      ? clampMonth(Number.parseInt(searchParams.get("month") ?? `${month}`, 10), month)
      : month;

  const totalHoney = hives.reduce(
    (sum, hive) => sum + (hive.honeyHarvests[0]?.total ?? 0),
    0,
  );
  const pendingTreatments = hives.reduce(
    (sum, hive) => sum + hive.treatments.filter((item) => item.status === "planned").length,
    0,
  );
  const avgWeight =
    hives.length > 0
      ? (
          hives.reduce((sum, hive) => sum + hive.sensors.weight.at(-1), 0) / hives.length
        ).toFixed(1)
      : "0.0";
  const summary = {
    totalHives: hives.length,
    totalHoney,
    pendingTreatments,
    avgWeight,
  };
  const manageableHives = hives.filter(
    (hive) => hive.currentUserRole === "owner" || hive.currentUserRole === "admin",
  );

  useEffect(() => {
    document.documentElement.classList.toggle("theme-light", theme === "light");
  }, [theme]);

  useEffect(() => {
    if (!inviteToken) {
      setInvitePreview(null);
      return;
    }

    let cancelled = false;

    async function loadInvitePreview() {
      try {
        const payload = await fetchInvite(inviteToken);
        if (!cancelled) {
          setInvitePreview(payload.invite);
        }
      } catch {
        if (!cancelled) {
          setInvitePreview({
            error: "Einladung nicht gefunden oder nicht mehr gueltig.",
          });
        }
      }
    }

    loadInvitePreview();

    return () => {
      cancelled = true;
    };
  }, [inviteToken]);

  useEffect(() => {
    if (!sessionToken) {
      setApiState((current) => ({ ...current, loading: false }));
      setHives([]);
      setUrbanChecks([]);
      setCameraInsightByHive({});
      return;
    }

    let cancelled = false;

    async function loadBootstrap() {
      setApiState({ loading: true, online: true, message: "" });
      try {
        const payload = await fetchBootstrap(sessionToken);
        if (cancelled) {
          return;
        }
        setCurrentUser(payload.currentUser);
        setHives(payload.hives ?? []);
        setUrbanChecks(payload.urbanChecks ?? []);
        setCameraInsightByHive(payload.cameraInsights ?? {});
        setInviteForm((current) => ({
          ...current,
          hiveId: current.hiveId || payload.hives?.[0]?.id || "",
        }));
        setApiState({ loading: false, online: true, message: "" });
      } catch (error) {
        if (cancelled) {
          return;
        }
        if (error.status === 401) {
          setSessionToken("");
          setCurrentUser(null);
          setAuthState({
            loading: false,
            error: "Deine Session ist abgelaufen. Bitte melde dich erneut an.",
          });
          setApiState({ loading: false, online: false, message: "" });
          return;
        }
        setApiState({
          loading: false,
          online: false,
          message: "Backend nicht erreichbar. Bitte API starten und erneut laden.",
        });
      }
    }

    loadBootstrap();

    return () => {
      cancelled = true;
    };
  }, [sessionToken, setCurrentUser, setSessionToken]);

  useEffect(() => {
    if (!detailMode && !inviteToken && !PATH_TO_SCREEN[path]) {
      navigate("/", { replace: true });
    }
  }, [detailMode, inviteToken, navigate, path]);

  useEffect(() => {
    if (detailMode && !activeHive && hives.length > 0) {
      navigate("/", { replace: true });
    }
  }, [activeHive, detailMode, hives.length, navigate]);

  useEffect(() => {
    const nextHiveId = manageableHives[0]?.id ?? "";
    if (inviteForm.hiveId && manageableHives.some((hive) => hive.id === inviteForm.hiveId)) {
      return;
    }
    if (inviteForm.hiveId === nextHiveId) {
      return;
    }
    setInviteForm((current) => ({ ...current, hiveId: nextHiveId }));
  }, [inviteForm.hiveId, manageableHives]);

  useEffect(() => {
    const nextHiveId = manageableHives[0]?.id ?? "";
    if (linkForm.hiveId && manageableHives.some((hive) => hive.id === linkForm.hiveId)) {
      return;
    }
    if (linkForm.hiveId === nextHiveId) {
      return;
    }
    setLinkForm((current) => ({ ...current, hiveId: nextHiveId }));
  }, [linkForm.hiveId, manageableHives]);

  useEffect(() => {
    if (!sessionToken || !inviteToken) {
      return;
    }

    let cancelled = false;

    async function acceptPendingInvite() {
      try {
        const payload = await acceptInvite(inviteToken, sessionToken);
        if (cancelled) {
          return;
        }
        setHives((current) => {
          const exists = current.some((hive) => hive.id === payload.hive.id);
          return exists
            ? current.map((hive) => (hive.id === payload.hive.id ? payload.hive : hive))
            : [...current, payload.hive];
        });
        setMemberMessage("Einladung angenommen.");
        navigate(`/hives/${encodeURIComponent(payload.hive.id)}?tab=log`, { replace: true });
      } catch (error) {
        if (!cancelled) {
          setAuthState((current) => ({
            ...current,
            error: error.message || "Einladung konnte nicht angenommen werden.",
          }));
        }
      }
    }

    acceptPendingInvite();

    return () => {
      cancelled = true;
    };
  }, [inviteToken, navigate, sessionToken]);

  useEffect(() => {
    if (!recording.active) {
      window.clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
      return undefined;
    }

    recordingIntervalRef.current = window.setInterval(() => {
      setRecording((current) => ({ ...current, seconds: current.seconds + 1 }));
    }, 1000);

    return () => {
      window.clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    };
  }, [recording.active]);

  useEffect(() => {
    nativeRecordingPreviewRef.current = nativeRecordingPreviewByHive;
  }, [nativeRecordingPreviewByHive]);

  useEffect(() => {
    return () => {
      window.clearInterval(recordingIntervalRef.current);
      window.clearTimeout(cameraTimeoutRef.current);
      Object.values(nativeRecordingPreviewRef.current).forEach((entry) => {
        if (entry?.audioUrl) {
          URL.revokeObjectURL(entry.audioUrl);
        }
      });
    };
  }, []);

  function reportApiFailure(message, error) {
    if (error?.status === 401) {
      setSessionToken("");
      setCurrentUser(null);
      setAuthState({
        loading: false,
        error: "Bitte erneut einloggen, um weiterzuarbeiten.",
      });
      return;
    }

    setApiState({
      loading: false,
      online: false,
      message,
    });
  }

  function clearApiMessage() {
    setApiState({
      loading: false,
      online: true,
      message: "",
    });
  }

  function navigateToScreen(screen) {
    if (modal === "voice" && recording.active) {
      void cancelRecording();
    }
    if (modal === "camera" && cameraBusyHiveId) {
      cancelCameraAnalysis();
    }
    setModal(null);
    navigate(SCREEN_PATHS[screen]);
  }

  function updateRouteParams(updates, options = {}) {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === undefined || value === "") {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    });
    setSearchParams(next, options);
  }

  function openHive(hiveId) {
    navigate(`/hives/${encodeURIComponent(hiveId)}?tab=log`);
  }

  function closeModal() {
    if (modal === "voice" && recording.active) {
      void cancelRecording();
    }
    if (modal === "camera" && cameraBusyHiveId) {
      cancelCameraAnalysis();
    }
    setVoiceCaptureError("");
    setCameraCaptureError("");
    setModal(null);
  }

  function resetForms() {
    setHiveForm(defaultHiveForm);
    setNoteForm(defaultNoteForm);
    setTreatmentForm({ ...defaultTreatmentForm, date: todayLocal() });
  }

  function handleHiveFormChange(event) {
    const { name, value } = event.target;
    setHiveForm((current) => ({ ...current, [name]: value }));
  }

  function handleNoteFormChange(event) {
    const { name, value } = event.target;
    setNoteForm((current) => ({ ...current, [name]: value }));
  }

  function handleTreatmentFormChange(event) {
    const { name, value } = event.target;
    setTreatmentForm((current) => ({ ...current, [name]: value }));
  }

  function handleAuthFormChange(event) {
    const { name, value } = event.target;
    setAuthForm((current) => ({ ...current, [name]: value }));
  }

  function handleInviteFormChange(event) {
    const { name, value } = event.target;
    setInviteForm((current) => ({ ...current, [name]: value }));
  }

  function handleLinkFormChange(event) {
    const { name, value } = event.target;
    setLinkForm((current) => ({ ...current, [name]: value }));
  }

  function handleDeleteAccountFormChange(event) {
    const { name, value } = event.target;
    setDeleteAccountForm((current) => ({ ...current, [name]: value }));
  }

  async function submitAuth(event) {
    event.preventDefault();
    setAuthState({ loading: true, error: "" });

    try {
      const payload =
        authMode === "login"
          ? await loginUser({
              email: authForm.email,
              password: authForm.password,
            })
          : await registerUser(authForm);

      setSessionToken(payload.session.token);
      setCurrentUser(payload.user);
      setAuthForm(defaultAuthForm);
      setAuthState({ loading: false, error: "" });
      clearApiMessage();
    } catch (error) {
      setAuthState({
        loading: false,
        error: error.message || "Authentifizierung fehlgeschlagen.",
      });
    }
  }

  function clearLocalSession() {
    Object.values(nativeRecordingPreviewRef.current).forEach((entry) => {
      if (entry?.audioUrl) {
        URL.revokeObjectURL(entry.audioUrl);
      }
    });
    setSessionToken("");
    setCurrentUser(null);
    setHives([]);
    setUrbanChecks([]);
    setCameraInsightByHive({});
    setInviteForm(defaultInviteForm);
    setLinkForm(defaultLinkForm);
    setDeleteAccountForm(defaultDeleteAccountForm);
    setDeleteAccountState({ loading: false, error: "" });
    setMemberMessage("");
    setLatestInvite(null);
    setInvitePreview(null);
    setNativeRecordingPreviewByHive({});
    setCameraCapturePreviewByHive({});
    setVoiceCaptureError("");
    setCameraCaptureError("");
    setModal(null);
  }

  async function logoutCurrentUser() {
    try {
      if (sessionToken) {
        await logoutUser(sessionToken);
      }
    } catch {
      // Logout should still clear the local session even if the server cannot be reached.
    }

    clearLocalSession();
    navigate("/");
  }

  async function submitDeleteAccount(event) {
    event.preventDefault();

    if (!deleteAccountForm.password || !deleteAccountForm.confirmation) {
      setDeleteAccountState({
        loading: false,
        error: "Bitte Passwort eingeben und LOESCHEN bestaetigen.",
      });
      return;
    }

    setDeleteAccountState({ loading: true, error: "" });

    try {
      const payload = await deleteAccount(deleteAccountForm, sessionToken);
      clearLocalSession();
      setHasOnboarded(false);
      navigate("/", { replace: true });
      setAuthState({
        loading: false,
        error: `Account geloescht. Entfernt: ${payload.summary.ownedHiveCount} eigene Voelker, ${payload.summary.memberHiveCount} Mitgliedschaften.`,
      });
    } catch (error) {
      setDeleteAccountState({
        loading: false,
        error: error.message || "Account konnte nicht geloescht werden.",
      });
    }
  }

  async function submitHive(event) {
    event.preventDefault();

    try {
      const payload = await createHive(hiveForm, sessionToken);
      setHives((current) => [...current, payload.hive]);
      setInviteForm((current) => ({ ...current, hiveId: payload.hive.id || current.hiveId }));
      clearApiMessage();
      resetForms();
      setModal(null);
      navigate(`/hives/${encodeURIComponent(payload.hive.id)}?tab=log`);
    } catch (error) {
      reportApiFailure("Volk konnte nicht gespeichert werden. Bitte API pruefen.", error);
    }
  }

  async function submitNote(event) {
    event.preventDefault();
    if (!activeHive || !noteForm.text.trim()) {
      return;
    }

    try {
      const payload = await createHiveNote(activeHive.id, noteForm, sessionToken);
      setHives((current) =>
        current.map((hive) => (hive.id === activeHive.id ? payload.hive : hive)),
      );
      clearApiMessage();
      setNoteForm(defaultNoteForm);
      setModal(null);
    } catch (error) {
      reportApiFailure("Notiz konnte nicht gespeichert werden. API bitte pruefen.", error);
    }
  }

  async function submitTreatment(event) {
    event.preventDefault();
    if (!activeHive || !treatmentForm.type.trim()) {
      return;
    }

    try {
      const payload = await createHiveTreatment(activeHive.id, treatmentForm, sessionToken);
      setHives((current) =>
        current.map((hive) => (hive.id === activeHive.id ? payload.hive : hive)),
      );
      clearApiMessage();
      setTreatmentForm({ ...defaultTreatmentForm, date: todayLocal() });
      setModal(null);
    } catch (error) {
      reportApiFailure("Behandlung konnte nicht gespeichert werden. API bitte pruefen.", error);
    }
  }

  async function toggleUrbanCheck(checkId) {
    try {
      const payload = await toggleUrbanCheckRequest(checkId, sessionToken);
      setUrbanChecks(payload.urbanChecks);
      clearApiMessage();
    } catch (error) {
      reportApiFailure("Checkliste konnte nicht aktualisiert werden. API bitte pruefen.", error);
    }
  }

  async function startRecording() {
    if (!activeHive) {
      return;
    }

    setVoiceCaptureError("");

    try {
      await startNativeVoiceRecording();
      setRecording({ active: true, seconds: 0, hiveId: activeHive.id });
    } catch (error) {
      setVoiceCaptureError(error?.message || "Mikrofonzugriff fehlgeschlagen. Bitte Berechtigung pruefen.");
    }
  }

  async function cancelRecording() {
    await discardNativeVoiceRecording();
    setRecording({ active: false, seconds: 0, hiveId: null });
  }

  async function saveRecording() {
    if (!activeHive || !recording.active || recording.hiveId !== activeHive.id) {
      return;
    }

    try {
      const nativeRecording = await stopNativeVoiceRecording();
      const payload = await createVoiceNote(
        activeHive.id,
        {
          seconds: nativeRecording.durationSeconds,
          audioDataUrl: nativeRecording.audioDataUrl,
          label: "iPhone-Sprachmemo",
        },
        sessionToken,
      );
      setHives((current) =>
        current.map((hive) => (hive.id === activeHive.id ? payload.hive : hive)),
      );
      setNativeRecordingPreviewByHive((current) => {
        if (current[activeHive.id]?.audioUrl) {
          URL.revokeObjectURL(current[activeHive.id].audioUrl);
        }
        return {
          ...current,
          [activeHive.id]: {
            audioUrl: nativeRecording.audioUrl,
            durationLabel: formatDuration(nativeRecording.durationSeconds),
            sizeLabel: `${(nativeRecording.size / 1024).toFixed(1)} KB`,
          },
        };
      });
      clearApiMessage();
      setRecording({ active: false, seconds: 0, hiveId: null });
      setVoiceCaptureError("");
      setModal(null);
    } catch (error) {
      setVoiceCaptureError(error?.message || "Sprachmemo konnte nicht gespeichert werden.");
      reportApiFailure("Sprachnotiz konnte nicht gespeichert werden. API bitte pruefen.", error);
    }
  }

  async function startCameraAnalysis() {
    if (!activeHive) {
      return;
    }

    setCameraCaptureError("");
    let capturedPhoto = null;

    try {
      const photo = await captureInspectionPhoto();
      capturedPhoto = photo;
      setCameraCapturePreviewByHive((current) => ({
        ...current,
        [activeHive.id]: photo,
      }));
    } catch (error) {
      setCameraCaptureError(error?.message || "Kamera konnte nicht geoeffnet werden.");
      return;
    }

    window.clearTimeout(cameraTimeoutRef.current);
    setCameraBusyHiveId(activeHive.id);

    cameraTimeoutRef.current = window.setTimeout(async () => {
      try {
        const payload = await createCameraAnalysis(
          activeHive.id,
          {
            photoDataUrl: capturedPhoto?.dataUrl,
            format: capturedPhoto?.format,
          },
          sessionToken,
        );
        setCameraInsightByHive((current) => ({
          ...current,
          [activeHive.id]: payload.analysis,
        }));
        setHives((current) =>
          current.map((hive) => (hive.id === activeHive.id ? payload.hive : hive)),
        );
        clearApiMessage();
        setCameraBusyHiveId(null);
        setCameraCaptureError("");
        setModal(null);
      } catch (error) {
        setCameraBusyHiveId(null);
        setCameraCaptureError(error?.message || "Analyse nach Fotoaufnahme fehlgeschlagen.");
        reportApiFailure("Kamera-Analyse konnte nicht gespeichert werden. API bitte pruefen.", error);
      }
    }, 1400);
  }

  function cancelCameraAnalysis() {
    window.clearTimeout(cameraTimeoutRef.current);
    cameraTimeoutRef.current = null;
    setCameraBusyHiveId(null);
  }

  async function submitInvite(event) {
    event.preventDefault();
    if (!inviteForm.hiveId || !inviteForm.email.trim()) {
      return;
    }

    try {
      const payload = await inviteHiveMember(
        inviteForm.hiveId,
        {
          email: inviteForm.email,
          role: inviteForm.role,
        },
        sessionToken,
      );
      setHives((current) =>
        current.map((hive) => (hive.id === inviteForm.hiveId ? payload.hive : hive)),
      );
      setMemberMessage("Mitglied erfolgreich aktualisiert.");
      setInviteForm((current) => ({ ...current, email: "" }));
      clearApiMessage();
    } catch (error) {
      setMemberMessage(error.message || "Einladung fehlgeschlagen.");
      reportApiFailure("Mitglied konnte nicht eingeladen werden.", error);
    }
  }

  async function submitInviteLink(event) {
    event.preventDefault();
    if (!linkForm.hiveId) {
      return;
    }

    try {
      const payload = await createInviteLink(
        linkForm.hiveId,
        {
          email: linkForm.email,
          role: linkForm.role,
        },
        sessionToken,
      );
      setLatestInvite(payload.invite);
      setMemberMessage("Invite-Link erzeugt.");
      setLinkForm((current) => ({ ...current, email: "" }));
      clearApiMessage();
    } catch (error) {
      setMemberMessage(error.message || "Invite-Link konnte nicht erzeugt werden.");
      reportApiFailure("Invite-Link konnte nicht erstellt werden.", error);
    }
  }

  if (!sessionToken) {
    return (
      <AuthScreen
        mode={authMode}
        values={authForm}
        onModeChange={setAuthMode}
        onChange={handleAuthFormChange}
        onSubmit={submitAuth}
        loading={authState.loading}
        error={authState.error}
        apiMessage={apiState.message}
        invitePreview={invitePreview}
      />
    );
  }

  if (!hasOnboarded) {
    return <Onboarding onFinish={() => setHasOnboarded(true)} />;
  }

  return (
    <div className={`app-shell ${theme === "light" ? "theme-light" : ""}`}>
      <div className="phone-frame">
        <AppHeader
          detailMode={detailMode}
          hive={activeHive}
          activeScreen={activeScreen}
          theme={theme}
          onToggleTheme={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
        />

        <main className="app-content">
          {apiState.loading ? (
            <section className="panel">
              <div className="panel__title">Verbinde mit API</div>
              <p>Der aktuelle Bestand wird gerade vom Server geladen.</p>
            </section>
          ) : null}

          {apiState.message ? (
            <section className={`panel ${apiState.online ? "" : "panel--danger"}`}>
              <div className="panel__title">{apiState.online ? "Serverstatus" : "Backend-Hinweis"}</div>
              <p>{apiState.message}</p>
            </section>
          ) : null}

          {activeScreen === "dashboard" ? (
            <>
              <PwaInstallCard />
              <DashboardScreen
                currentMonth={month}
                hives={hives}
                nectar={NECTAR_CALENDAR}
                queenColors={QUEEN_COLORS}
                tip={TIPS[month]}
                weather={WEATHER}
                summary={summary}
                onOpenHive={openHive}
                onOpenScreen={navigateToScreen}
              />
            </>
          ) : null}

          {activeScreen === "planner" ? <PlannerScreen hives={hives} /> : null}

          {activeScreen === "conditions" ? (
            <ConditionsScreen weather={WEATHER} nectar={NECTAR_CALENDAR} currentMonth={month} />
          ) : null}

          {activeScreen === "learn" ? (
            <LearnScreen
              currentMonth={month}
              learnMonth={learnMonth}
              onChangeMonth={(nextMonth) => updateRouteParams({ month: String(nextMonth) })}
              yearTasks={YEAR_TASKS}
              tip={TIPS[learnMonth]}
              urbanChecks={urbanChecks}
              onToggleCheck={toggleUrbanCheck}
              mentors={MENTORS}
            />
          ) : null}

          {activeScreen === "community" ? (
            <CommunityScreen
              tab={communityTab}
              onChangeTab={(tab) => updateRouteParams({ tab })}
              feed={COMMUNITY_FEED}
              exchangeItems={EXCHANGE_ITEMS}
              currentUser={currentUser}
              memberHives={hives}
              inviteForm={inviteForm}
              onInviteFormChange={handleInviteFormChange}
              onInviteMember={submitInvite}
              onLogout={logoutCurrentUser}
              memberMessage={memberMessage}
              linkForm={linkForm}
              onLinkFormChange={handleLinkFormChange}
              onCreateInviteLink={submitInviteLink}
              latestInvite={latestInvite}
              deleteAccountForm={deleteAccountForm}
              onDeleteAccountFormChange={handleDeleteAccountFormChange}
              onDeleteAccount={submitDeleteAccount}
              deleteAccountState={deleteAccountState}
            />
          ) : null}

          {activeScreen === "business" ? (
            <BusinessScreen
              tab={businessTab}
              onChangeTab={(tab) => updateRouteParams({ tab })}
              totalHoney={summary.totalHoney}
              customers={HONEY_CUSTOMERS}
              achievements={ACHIEVEMENTS}
            />
          ) : null}

          {detailMode && activeHive ? (
            <HiveDetailScreen
              hive={activeHive}
              queenColors={QUEEN_COLORS}
              tab={detailTab}
              onTabChange={(tab) => updateRouteParams({ tab })}
              onBack={() => navigate("/")}
              onOpenModal={setModal}
              cameraInsight={cameraInsightByHive[activeHive.id]}
              isAnalyzing={cameraBusyHiveId === activeHive.id}
              recording={recording}
              canEdit={activeHive.currentUserRole !== "viewer"}
              currentUserRole={activeHive.currentUserRole}
              nativeRecordingPreview={nativeRecordingPreviewByHive[activeHive.id]}
              cameraCapturePreview={cameraCapturePreviewByHive[activeHive.id]}
            />
          ) : null}
        </main>

        {!detailMode ? (
          <button
            type="button"
            className="fab-button"
            onClick={() => {
              resetForms();
              setModal("hive");
            }}
            aria-label="Volk hinzufügen"
          >
            <PlusIcon size={22} />
          </button>
        ) : null}

        <BottomNav active={detailMode ? "dashboard" : activeScreen} onChange={navigateToScreen} />
      </div>

      {modal === "hive" ? (
        <ModalSheet title="Neues Volk" onClose={closeModal}>
          <form className="sheet-form" onSubmit={submitHive}>
            <TextField label="Name" name="name" value={hiveForm.name} onChange={handleHiveFormChange} placeholder="z. B. Linde" />
            <TextField label="Standort" name="location" value={hiveForm.location} onChange={handleHiveFormChange} placeholder="Dachterrasse, Hof ..." />
            <div className="sheet-form__row">
              <TextField label="Rähmchen" name="frames" value={hiveForm.frames} onChange={handleHiveFormChange} type="number" />
              <SelectField
                label="Stärke"
                name="strength"
                value={hiveForm.strength}
                onChange={handleHiveFormChange}
                options={[
                  { value: "stark", label: "Stark" },
                  { value: "mittel", label: "Mittel" },
                  { value: "schwach", label: "Schwach" },
                ]}
              />
            </div>
            <div className="sheet-form__subheading">Koenigin</div>
            <div className="sheet-form__row">
              <TextField label="Name" name="queenName" value={hiveForm.queenName} onChange={handleHiveFormChange} placeholder="Bella" />
              <TextField label="Jahr" name="queenYear" value={hiveForm.queenYear} onChange={handleHiveFormChange} type="number" />
            </div>
            <div className="sheet-form__row">
              <SelectField
                label="Farbe"
                name="queenColor"
                value={hiveForm.queenColor}
                onChange={handleHiveFormChange}
                options={Object.keys(QUEEN_COLORS).map((color) => ({
                  value: color,
                  label: color,
                }))}
              />
              <TextField label="Herkunft" name="queenOrigin" value={hiveForm.queenOrigin} onChange={handleHiveFormChange} placeholder="Imkerverein" />
            </div>
            <button type="submit" className="primary-button primary-button--full">
              Volk anlegen
            </button>
          </form>
        </ModalSheet>
      ) : null}

      {modal === "note" ? (
        <ModalSheet title="Neuer Eintrag" onClose={closeModal}>
          <form className="sheet-form" onSubmit={submitNote}>
            <SelectField
              label="Typ"
              name="type"
              value={noteForm.type}
              onChange={handleNoteFormChange}
              options={[
                { value: "inspection", label: "Durchsicht" },
                { value: "treatment", label: "Behandlung" },
                { value: "management", label: "Pflege" },
              ]}
            />
            <TextAreaField
              label="Notiz"
              name="text"
              value={noteForm.text}
              onChange={handleNoteFormChange}
              placeholder="Was hast du beobachtet?"
            />
            <button type="submit" className="primary-button primary-button--full">
              Speichern
            </button>
          </form>
        </ModalSheet>
      ) : null}

      {modal === "treatment" ? (
        <ModalSheet title="Behandlung planen" onClose={closeModal}>
          <form className="sheet-form" onSubmit={submitTreatment}>
            <SelectField
              label="Behandlung"
              name="type"
              value={treatmentForm.type}
              onChange={handleTreatmentFormChange}
              options={[
                { value: "Ameisensaeure", label: "Ameisensaeure" },
                { value: "Oxalsaeure", label: "Oxalsaeure" },
                { value: "Milchsaeure", label: "Milchsaeure" },
                { value: "Thymol", label: "Thymol" },
              ]}
            />
            <div className="sheet-form__row">
              <TextField label="Methode" name="method" value={treatmentForm.method} onChange={handleTreatmentFormChange} placeholder="Langzeit" />
              <TextField label="Datum" name="date" value={treatmentForm.date} onChange={handleTreatmentFormChange} type="date" />
            </div>
            <TextField label="Dosis" name="dose" value={treatmentForm.dose} onChange={handleTreatmentFormChange} placeholder="200 ml 60 Prozent" />
            <TextAreaField
              label="Notizen"
              name="notes"
              value={treatmentForm.notes}
              onChange={handleTreatmentFormChange}
              placeholder="Weitere Hinweise"
            />
            <button type="submit" className="primary-button primary-button--full">
              Plan speichern
            </button>
          </form>
        </ModalSheet>
      ) : null}

      {modal === "voice" ? (
        <ModalSheet title="Sprachnotiz" onClose={closeModal}>
          <div className="sheet-form">
            <section className="recorder-card">
              <div className={`recorder-card__pulse ${recording.active ? "is-live" : ""}`}>
                <BeeIcon size={28} />
              </div>
              <strong>{recording.active ? formatDuration(recording.seconds) : "Bereit fuer Aufnahme"}</strong>
              <p>{activeHive?.name} · nutzt jetzt Mikrofonzugriff statt Demo-Timer</p>
            </section>
            {voiceCaptureError ? <p className="soft-text capture-error">{voiceCaptureError}</p> : null}
            <div className="inline-actions">
              {!recording.active ? (
                <button type="button" className="primary-button" onClick={() => void startRecording()}>
                  Aufnahme starten
                </button>
              ) : (
                <>
                  <button type="button" className="secondary-button" onClick={() => void cancelRecording()}>
                    Verwerfen
                  </button>
                  <button type="button" className="primary-button" onClick={saveRecording}>
                    Speichern
                  </button>
                </>
              )}
            </div>
          </div>
        </ModalSheet>
      ) : null}

      {modal === "camera" ? (
        <ModalSheet title="Kamera-Analyse" onClose={closeModal}>
          <div className="sheet-form">
            <section className="recorder-card">
              <div className={`recorder-card__pulse ${cameraBusyHiveId ? "is-live" : ""}`}>
                <BeeIcon size={28} />
              </div>
              <strong>{cameraBusyHiveId ? "Foto wird ausgewertet" : "Kamera bereit"}</strong>
              <p>Auf dem iPhone wird jetzt zuerst ein echtes Foto aufgenommen und danach analysiert.</p>
            </section>
            {cameraCaptureError ? <p className="soft-text capture-error">{cameraCaptureError}</p> : null}
            <button type="button" className="primary-button primary-button--full" onClick={() => void startCameraAnalysis()} disabled={Boolean(cameraBusyHiveId)}>
              {cameraBusyHiveId ? "Bitte warten..." : "Foto aufnehmen und analysieren"}
            </button>
          </div>
        </ModalSheet>
      ) : null}
    </div>
  );
}
