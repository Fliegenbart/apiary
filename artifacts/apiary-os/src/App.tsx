import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useGetMe } from "@workspace/api-client-react";
import { Suspense, lazy, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HoneycombLoader } from "@/components/ui";

const NotFound = lazy(() => import("@/pages/not-found"));
const Login = lazy(() => import("@/pages/login"));
const Register = lazy(() => import("@/pages/register"));
const Dashboard = lazy(() => import("@/pages/dashboard"));
const Hives = lazy(() => import("@/pages/hives"));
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
        <HoneycombLoader />
      </div>
    );
  }

  if (isError && !onAuthRoute) {
    return <Login />;
  }

  return <>{children}</>;
}

function AppPageLoader() {
  return (
    <div className="min-h-screen w-full bg-background flex items-center justify-center">
      <HoneycombLoader />
    </div>
  );
}

function AnimatedPage({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Router() {
  const [location] = useLocation();

  return (
    <Suspense fallback={<AppPageLoader />}>
      <AnimatePresence mode="wait">
        <AnimatedPage key={location}>
          <Switch>
            <Route path="/login" component={Login} />
            <Route path="/register" component={Register} />

            <Route path="/">
              <AuthGuard><Dashboard /></AuthGuard>
            </Route>
            <Route path="/hives">
              <AuthGuard><Hives /></AuthGuard>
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
        </AnimatedPage>
      </AnimatePresence>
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
