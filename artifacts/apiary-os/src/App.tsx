import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useGetMe } from "@workspace/api-client-react";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

// Pages
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import HiveDetail from "@/pages/hive-detail";
import Planner from "@/pages/planner";
import Conditions from "@/pages/conditions";
import Learn from "@/pages/learn";
import More from "@/pages/more";
import Community from "@/pages/community";
import Business from "@/pages/business";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Auth Guard
function AuthGuard({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { data: user, isLoading, isError } = useGetMe();

  useEffect(() => {
    if (!isLoading && isError && location !== "/login" && location !== "/register") {
      setLocation("/login");
    }
  }, [isLoading, isError, location, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError && location !== "/login" && location !== "/register") {
    return null;
  }

  return <>{children}</>;
}

function Router() {
  return (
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
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
