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

interface AppContentProps {
  isLoggedIn: boolean;
  onLogin: () => void;
  onLogout: () => void;
}

function AppContent({ isLoggedIn, onLogin, onLogout }: AppContentProps) {
  const [location] = useLocation();

  if (!isLoggedIn && location !== "/login" && location !== "/") {
    return <LoginPage onLogin={onLogin} />;
  }

  return (
    <Switch>
      <Route path="/login" component={() => <LoginPage onLogin={onLogin} />} />
      <Route path="/dashboard" component={() => <Dashboard onLogout={onLogout} />} />
      <Route path="/profile" component={() => <ProfilePage />} />
      <Route path="/" component={() => isLoggedIn ? <Dashboard onLogout={onLogout} /> : <LoginPage onLogin={onLogin} />} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AppContent isLoggedIn={isLoggedIn} onLogin={handleLogin} onLogout={handleLogout} />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
