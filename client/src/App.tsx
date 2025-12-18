import { useState, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import LoginPage from "@/pages/login";
import ProfilePage from "@/pages/profile";
import RequestDetailPage from "@/pages/request-detail";
import NewRequestPage from "@/pages/new-request";

interface AppContentProps {
  isLoggedIn: boolean;
  onLogin: () => void;
  onLogout: () => void;
  requests: any[];
  onAddRequest: (request: any) => void;
  isLoading: boolean;
}

function AppContent({ isLoggedIn, onLogin, onLogout, requests, onAddRequest, isLoading }: AppContentProps) {
  const [location] = useLocation();

  if (!isLoggedIn && location !== "/login" && location !== "/") {
    return <LoginPage onLogin={onLogin} />;
  }

  return (
    <Switch>
      <Route path="/login" component={() => <LoginPage onLogin={onLogin} />} />
      <Route path="/dashboard" component={() => <Dashboard onLogout={onLogout} requests={requests} />} />
      <Route path="/profile" component={() => <ProfilePage />} />
      <Route path="/request/new" component={() => <NewRequestPage onAddRequest={onAddRequest} />} />
      <Route path="/request/:id" component={({ params }: any) => <RequestDetailPage requestId={params.id} requests={requests} />} />
      <Route path="/" component={() => isLoggedIn ? <Dashboard onLogout={onLogout} requests={requests} /> : <LoginPage onLogin={onLogin} />} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [requests, setRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch requests from API on mount and after updates
  const fetchRequests = async () => {
    try {
      const res = await fetch("/api/requests");
      if (res.ok) {
        const data = await res.json();
        setRequests(data);
      }
    } catch (error) {
      console.error("Failed to fetch requests:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  const handleAddRequest = (newRequest: any) => {
    // Refetch all requests to ensure we have the latest data
    fetchRequests();
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AppContent 
          isLoggedIn={isLoggedIn} 
          onLogin={handleLogin} 
          onLogout={handleLogout}
          requests={requests}
          onAddRequest={handleAddRequest}
          isLoading={isLoading}
        />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
