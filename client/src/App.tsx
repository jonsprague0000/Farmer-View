import { useState } from "react";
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

// Mock Data - Real GPS Coordinates from Different US Locations
const INITIAL_REQUESTS = [
  { date: "2024-06-01", id: "SO1001", status: "Complete", name: "Hank Dawson", notes: "Gate code is 1234#", location: "34.0522° N, 118.2437° W" },
  { date: "2024-07-02", id: "SO1002", status: "Complete", name: "Sarah Martinez", notes: "Left gate open", location: "40.7128° N, 74.0060° W" },
  { date: "2023-06-05", id: "SO1003", status: "Complete", name: "John Smith", notes: "Standard pickup", location: "41.8781° N, 87.6298° W" },
  { date: "2024-08-15", id: "SO1004", status: "Pending", name: "Emma Wilson", notes: "Call before arrival", location: "47.6062° N, 122.3321° W" },
  { date: "2024-08-20", id: "SO1005", status: "Scheduled", name: "Michael Chen", notes: "Evening pickup", location: "37.7749° N, 122.4194° W" },
  { date: "2024-09-01", id: "SO1006", status: "Complete", name: "Jessica Lee", notes: "Large order", location: "33.7490° N, 84.3880° W" },
  { date: "2024-09-05", id: "SO1007", status: "Pending", name: "Robert Garcia", notes: "Same as usual", location: "28.5421° N, 81.3723° W" },
  { date: "2024-09-10", id: "SO1008", status: "Scheduled", name: "Lisa Anderson", notes: "Early morning", location: "39.7392° N, 104.9903° W" },
];

interface AppContentProps {
  isLoggedIn: boolean;
  onLogin: () => void;
  onLogout: () => void;
  requests: any[];
  onAddRequest: (request: any) => void;
}

function AppContent({ isLoggedIn, onLogin, onLogout, requests, onAddRequest }: AppContentProps) {
  const [location] = useLocation();

  if (!isLoggedIn && location !== "/login" && location !== "/") {
    return <LoginPage onLogin={onLogin} />;
  }

  return (
    <Switch>
      <Route path="/login" component={() => <LoginPage onLogin={onLogin} />} />
      <Route path="/dashboard" component={() => <Dashboard onLogout={onLogout} requests={requests} />} />
      <Route path="/profile" component={() => <ProfilePage />} />
      <Route path="/request/:id" component={({ params }: any) => <RequestDetailPage requestId={params.id} requests={requests} />} />
      <Route path="/request/new" component={() => <NewRequestPage onAddRequest={onAddRequest} />} />
      <Route path="/" component={() => isLoggedIn ? <Dashboard onLogout={onLogout} requests={requests} /> : <LoginPage onLogin={onLogin} />} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  const handleAddRequest = (newRequest: any) => {
    setRequests(prev => [newRequest, ...prev]);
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
        />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
