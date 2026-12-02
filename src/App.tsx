import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import ForgotPassword from "./pages/ForgotPassword";
import UpdatePassword from "./pages/UpdatePassword";
import ResetPasswordDirect from "./pages/ResetPasswordDirect";
import Ciclos from "./pages/Ciclos";
import NotFound from "./pages/NotFound";
import InstallPWA from "./components/InstallPWA";
import { WorldCupAnimation } from "./components/WorldCupAnimation";
import { ChristmasLayer } from "./components/christmas/ChristmasLayer";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/update-password" element={<UpdatePassword />} />
          <Route path="/reset-password" element={<UpdatePassword />} />
          <Route path="/reset-password-direct" element={<ResetPasswordDirect />} />
          <Route path="/ciclos" element={<Ciclos />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <InstallPWA />
        <WorldCupAnimation />
        <ChristmasLayer />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
