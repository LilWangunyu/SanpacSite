import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Dashboard from "@/pages/dashboard";
import Operator from "@/pages/operator";
import Technician from "@/pages/technician";
import TeamLeader from "@/pages/team-leader";
import Engineer from "@/pages/engineer";
import Director from "@/pages/director";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/operator" component={Operator} />
      <Route path="/technician" component={Technician} />
      <Route path="/team-leader" component={TeamLeader} />
      <Route path="/engineer" component={Engineer} />
      <Route path="/director" component={Director} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
