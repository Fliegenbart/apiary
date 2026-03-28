import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useGetMe } from "@workspace/api-client-react";
import { Loader2 } from "lucide-react";
import { Suspense, lazy, useEffect } from "react";

const NotFound = lazy(() => import("@/pages/not-found"));
const Login = lazy(() => import("@/pages/login"));
const Register = lazy(() => import("@/pages/register"));
const Dashboard = lazy(() => import("@/pages/dashboard"));
const HiveDetail = lazy(() => import("@/pages/hive-detail"));
const Planner = lazy(() => import("@/pages/planner"));
const Conditions = lazy(() => import("@/pages/conditions"));
const Learn = lazy(() => import("@/pages/learn"));
const More = lazy(() => import("@/pages/more"));
const Community = lazy(() => import("@/pages/community"));
const Business = lazy(() => import("@/pages/business"));
const routerBase = import.meta.env.BASE_URL === "/" || import.meta.env.BASE_URL === "./"
  ? ""
  : import.meta.env.BASE_URL.replace(/\/$/, "");

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function normalizeRoute(path: string) {
  if (!path || path === "/index.html") {
    return "/";
  }

  if (path.startsWith("/index.html/")) {
    return path.slice("/index.html".length);
  }

  if (path.length > 1 && path.endsWith("/")) {
    return path.slice(0, -1);
  }

  return path;
}

function isAuthRoute(path: string) {
  return path === "/login" || path === "/register";
}

// Auth Guard
function AuthGuard({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { isLoading, isError } = useGetMe();
  const normalizedLocation = normalizeRoute(location);
  const onAuthRoute = isAuthRoute(normalizedLocation);

  useEffect(() => {
    if (!isLoading && isError && !onAuthRoute) {
      setLocation("/login");
    }
  }, [isLoading, isError, onAuthRoute, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 rounded-[2rem] bg-surface-container-lowest px-6 py-8 shadow-[0_20px_40px_rgba(27,28,25,0.08)]">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl honey-gradient text-white shadow-[0_18px_36px_rgba(6,27,14,0.22)]">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
          <div className="text-center">
            <p className="font-sans text-lg font-semibold text-on-surface">Apiary OS</p>
            <p className="text-sm text-on-surface-variant">Wir laden deine Daten.</p>
          </div>
        </div>
      </div>
    );
  }

  if (isError && !onAuthRoute) {
    return <Login />;
  }

  return <>{children}</>;
}

function PageLoader() {
  return (
    <div className="min-h-screen w-full bg-background flex items-center justify-center">
      <div className="flex flex-col items-center gap-4 rounded-[2rem] bg-surface-container-lowest px-6 py-8 shadow-[0_20px_40px_rgba(27,28,25,0.08)]">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl honey-gradient text-white shadow-[0_18px_36px_rgba(6,27,14,0.22)]">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
        <p className="font-sans text-lg font-semibold text-on-surface">Apiary OS</p>
      </div>
    </div>
  );
}

function Router() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Switch>
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        
        <Route path="/">
          <AuthGuard><Dashboard /></AuthGuard>
        </Route>
        <Route path="/hives/:hiveId">
          <AuthGuard><HiveDetail /></AuthGuard>
        </Route>
        <Route path="/planner">
          <AuthGuard><Planner /></AuthGuard>
        </Route>
        <Route path="/conditions">
          <AuthGuard><Conditions /></AuthGuard>
        </Route>
        <Route path="/learn">
          <AuthGuard><Learn /></AuthGuard>
        </Route>
        <Route path="/more">
          <AuthGuard><More /></AuthGuard>
        </Route>
        <Route path="/community">
          <AuthGuard><Community /></AuthGuard>
        </Route>
        <Route path="/business">
          <AuthGuard><Business /></AuthGuard>
        </Route>
        
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={routerBase}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
