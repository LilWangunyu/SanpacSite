export interface DashboardStats {
  activeTickets: number;
  breakdownTickets: number;
  plannedMaintenance: number;
  monthlyCosts: number;
  urgentBreakdowns: number;
  avgResponseTime: number;
  upcomingMaintenance: number;
  pendingAuthorizations: number;
  workInProgress: number;
  pendingReview: number;
  directorApproval: number;
}

export interface ShiftInfo {
  shift: string;
  time: string;
}

export interface Portal {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  route: string;
}
