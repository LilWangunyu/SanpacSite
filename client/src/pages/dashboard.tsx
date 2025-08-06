import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Settings, Clock, User, Wrench, CheckCircle, Lightbulb, Building2, AlertTriangle, Calendar, TrendingUp, TrendingDown, Download, BarChart3 } from "lucide-react";
import sanpacLogo from "@assets/download_1754462508136.png";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import StatsCard from "@/components/stats-card";
import PortalCard from "@/components/portal-card";
import RecentTickets from "@/components/recent-tickets";
import WorkflowStatus from "@/components/workflow-status";
import TicketModal from "@/components/ticket-modal";
import { DashboardStats, ShiftInfo, Portal } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

const portals: Portal[] = [
  {
    id: "operator",
    name: "Operator Portal",
    description: "Report machine issues",
    icon: User,
    color: "text-blue-600",
    bgColor: "bg-blue-100",
    route: "/operator"
  },
  {
    id: "technician",
    name: "Technician Portal",
    description: "Execute maintenance work",
    icon: Settings,
    color: "text-green-600",
    bgColor: "bg-green-100",
    route: "/technician"
  },
  {
    id: "team-leader",
    name: "Team Leader Portal",
    description: "Authorize & review work",
    icon: CheckCircle,
    color: "text-purple-600",
    bgColor: "bg-purple-100",
    route: "/team-leader"
  },
  {
    id: "engineer",
    name: "Engineer Portal",
    description: "Technical review & approval",
    icon: Lightbulb,
    color: "text-orange-600",
    bgColor: "bg-orange-100",
    route: "/engineer"
  },
  {
    id: "director",
    name: "Director Portal",
    description: "Executive dashboard",
    icon: Building2,
    color: "text-yellow-600",
    bgColor: "bg-yellow-100",
    route: "/director"
  }
];

export default function Dashboard() {
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [ticketType, setTicketType] = useState<'breakdown' | 'planned'>('breakdown');
  const [showDirectorLogin, setShowDirectorLogin] = useState(false);

  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ['/api/stats'],
  });

  const { data: shiftInfo } = useQuery<ShiftInfo>({
    queryKey: ['/api/shift'],
    refetchInterval: 60000, // Refresh every minute
  });

  const handleCreateTicket = (type: 'breakdown' | 'planned') => {
    setTicketType(type);
    setShowTicketModal(true);
  };

  const handleExport = (type: 'pdf' | 'csv') => {
    // TODO: Implement export functionality
    console.log(`Exporting ${type}...`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navigation Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="bg-white p-2 rounded-lg shadow-sm border">
                <img src={sanpacLogo} alt="SANPAC Africa Limited" className="w-10 h-8 object-contain" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">SANPAC Maintenance System</h1>
                <p className="text-sm text-gray-500">Industrial Workflow Management</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Clock className="w-4 h-4" />
                <span className="capitalize">{shiftInfo?.shift || 'Day'} Shift</span>
                <span className="text-gray-400">|</span>
                <span>{shiftInfo?.time || '14:35 EAT'}</span>
              </div>
              <Dialog open={showDirectorLogin} onOpenChange={setShowDirectorLogin}>
                <DialogTrigger asChild>
                  <Button className="bg-sanpac-navy text-white hover:bg-sanpac-navy-dark">
                    Director Access
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Director Login</DialogTitle>
                  </DialogHeader>
                  <div className="p-4">
                    <p className="text-sm text-gray-600 mb-4">
                      Enter the director password to access the executive dashboard.
                    </p>
                    <input 
                      type="password" 
                      placeholder="Enter password" 
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sanpac-navy focus:border-transparent"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && e.currentTarget.value === 'sanpacafrica') {
                          window.location.href = '/director';
                        }
                      }}
                    />
                    <p className="text-xs text-gray-500 mt-2">Default password: sanpacafrica</p>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Active Tickets"
            value={stats?.activeTickets || 0}
            icon={BarChart3}
            color="blue"
            trend={{ value: 2, label: "from yesterday", direction: "up" }}
          />
          <StatsCard
            title="Breakdown Tickets"
            value={stats?.breakdownTickets || 0}
            icon={AlertTriangle}
            color="red"
            subtitle={`${stats?.urgentBreakdowns || 0} urgent • ${stats?.avgResponseTime || 0} min avg response`}
          />
          <StatsCard
            title="Planned Maintenance"
            value={stats?.plannedMaintenance || 0}
            icon={Calendar}
            color="blue"
            subtitle={`${stats?.upcomingMaintenance || 0} scheduled today`}
          />
          <StatsCard
            title="Monthly Costs"
            value={formatCurrency(stats?.monthlyCosts || 0)}
            icon={TrendingDown}
            color="yellow"
            trend={{ value: 15, label: "under budget", direction: "down" }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions and Portals */}
          <div className="lg:col-span-2">
            {/* Quick Actions */}
            <Card className="mb-8">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button
                    onClick={() => handleCreateTicket('breakdown')}
                    className="bg-red-50 border-2 border-red-200 text-red-700 hover:bg-red-100 hover:text-red-800 h-auto p-6 justify-start"
                    variant="ghost"
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="text-left">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className="bg-red-500 p-3 rounded-lg">
                            <AlertTriangle className="w-6 h-6 text-white" />
                          </div>
                        </div>
                        <h3 className="text-lg font-semibold mb-2">Report Breakdown</h3>
                        <p className="text-sm text-gray-600">Create an emergency maintenance ticket for machine failure or safety issues</p>
                      </div>
                    </div>
                  </Button>

                  <Button
                    onClick={() => handleCreateTicket('planned')}
                    className="bg-blue-50 border-2 border-blue-200 text-blue-700 hover:bg-blue-100 hover:text-blue-800 h-auto p-6 justify-start"
                    variant="ghost"
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="text-left">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className="bg-sanpac-navy p-3 rounded-lg">
                            <Calendar className="w-6 h-6 text-white" />
                          </div>
                        </div>
                        <h3 className="text-lg font-semibold mb-2">Schedule Maintenance</h3>
                        <p className="text-sm text-gray-600">Plan preventive maintenance activities and schedule resources</p>
                      </div>
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Role-Based Access Portals */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-6">Access Portals</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {portals.map((portal) => (
                    <PortalCard key={portal.id} portal={portal} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity & Workflow Status */}
          <div className="space-y-8">
            <RecentTickets />
            <WorkflowStatus stats={stats} />
            
            {/* Quick Export */}
            <div className="bg-gradient-to-r from-sanpac-navy to-blue-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Export Reports</h3>
                <div className="bg-white bg-opacity-20 p-1 rounded">
                  <img src={sanpacLogo} alt="SANPAC" className="w-8 h-6 object-contain opacity-90" />
                </div>
              </div>
              <div className="space-y-3">
                <Button
                  onClick={() => handleExport('pdf')}
                  className="w-full bg-white bg-opacity-20 hover:bg-opacity-30 text-white border-0"
                  variant="ghost"
                >
                  <div className="flex items-center space-x-3">
                    <Download className="w-5 h-5" />
                    <span className="font-medium">Download PDF Report</span>
                  </div>
                </Button>
                <Button
                  onClick={() => handleExport('csv')}
                  className="w-full bg-white bg-opacity-20 hover:bg-opacity-30 text-white border-0"
                  variant="ghost"
                >
                  <div className="flex items-center space-x-3">
                    <TrendingUp className="w-5 h-5" />
                    <span className="font-medium">Export to Google Sheets</span>
                  </div>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ticket Creation Modal */}
      <TicketModal
        open={showTicketModal}
        onOpenChange={setShowTicketModal}
        type={ticketType}
      />
    </div>
  );
}
