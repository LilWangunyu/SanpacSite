import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowLeft, Building2, Download, Filter, Search, Calendar } from "lucide-react";
import sanpacLogo from "@assets/download_1754462508136.png";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Ticket } from "@shared/schema";
import { DashboardStats } from "@/lib/types";
import { getRelativeTime, getStatusColor, getTypeColor, formatCurrency } from "@/lib/utils";
import StatsCard from "@/components/stats-card";
import { BarChart3, AlertTriangle, Calendar as CalendarIcon, TrendingDown } from "lucide-react";

export default function Director() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ['/api/stats'],
  });

  const { data: tickets = [] } = useQuery<Ticket[]>({
    queryKey: ['/api/tickets'],
  });

  const pendingDirectorApproval = tickets.filter(ticket => ticket.status === 'approved');

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.ticketNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.machineName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.problemDescription.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || ticket.status === statusFilter;
    const matchesType = typeFilter === "all" || ticket.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleExport = (type: 'pdf' | 'csv') => {
    console.log(`Exporting ${type}...`);
    // TODO: Implement actual export functionality
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div className="h-6 w-px bg-gray-300" />
              <div className="flex items-center space-x-3">
                <div className="bg-white p-1 rounded-lg shadow-sm border mr-2">
                  <img src={sanpacLogo} alt="SANPAC" className="w-8 h-6 object-contain" />
                </div>
                <div className="bg-yellow-100 p-2 rounded-lg">
                  <Building2 className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Director Portal</h1>
                  <p className="text-sm text-gray-500">Executive dashboard and final approvals</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button
                onClick={() => handleExport('pdf')}
                variant="outline"
                size="sm"
              >
                <Download className="w-4 h-4 mr-2" />
                Export PDF
              </Button>
              <Button
                onClick={() => handleExport('csv')}
                variant="outline"
                size="sm"
              >
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Executive Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Active Tickets"
            value={stats?.activeTickets || 0}
            icon={BarChart3}
            color="blue"
          />
          <StatsCard
            title="Breakdown Tickets"
            value={stats?.breakdownTickets || 0}
            icon={AlertTriangle}
            color="red"
          />
          <StatsCard
            title="Planned Maintenance"
            value={stats?.plannedMaintenance || 0}
            icon={CalendarIcon}
            color="blue"
          />
          <StatsCard
            title="Monthly Costs"
            value={formatCurrency(stats?.monthlyCosts || 0)}
            icon={TrendingDown}
            color="yellow"
          />
        </div>

        {/* Pending Director Approval */}
        {pendingDirectorApproval.length > 0 && (
          <Card className="mb-8 border-l-4 border-l-yellow-500">
            <CardHeader>
              <CardTitle className="text-yellow-700">
                Tickets Requiring Director Approval ({pendingDirectorApproval.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pendingDirectorApproval.map((ticket) => (
                  <Card key={ticket.id} className="bg-yellow-50">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold">{ticket.ticketNumber}</h3>
                            <Badge className={getTypeColor(ticket.type)}>
                              {ticket.type}
                            </Badge>
                          </div>
                          <p className="text-gray-600">
                            {ticket.machineName} - {ticket.problemDescription}
                          </p>
                          <p className="text-sm text-gray-500">
                            Cost: {formatCurrency(Number(ticket.totalCost) || 0)}
                          </p>
                        </div>
                        <div className="flex space-x-2">
                          <Button size="sm" className="bg-green-600 hover:bg-green-700">
                            Approve & Close
                          </Button>
                          <Button size="sm" variant="outline">
                            Review Details
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* All Tickets with Filters */}
        <Card>
          <CardHeader>
            <CardTitle>All Maintenance Tickets</CardTitle>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex items-center space-x-2">
                <Search className="w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search tickets..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="max-w-sm"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="created">Created</SelectItem>
                  <SelectItem value="authorized">Authorized</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="reviewed">Reviewed</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="breakdown">Breakdown</SelectItem>
                  <SelectItem value="planned">Planned</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {filteredTickets.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No tickets found matching your criteria</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTickets.map((ticket) => (
                  <Card key={ticket.id} className="hover:bg-gray-50">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold">{ticket.ticketNumber}</h3>
                            <Badge className={getStatusColor(ticket.status)}>
                              {ticket.status}
                            </Badge>
                            <Badge className={getTypeColor(ticket.type)}>
                              {ticket.type}
                            </Badge>
                            {ticket.priority === 'urgent' && (
                              <Badge className="bg-red-100 text-red-800">URGENT</Badge>
                            )}
                          </div>
                          <p className="text-gray-600 mb-1">
                            <strong>Machine:</strong> {ticket.machineName}
                          </p>
                          <p className="text-gray-600 mb-1">
                            <strong>Issue:</strong> {ticket.problemDescription}
                          </p>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span>Reported: {getRelativeTime(ticket.createdAt || new Date())}</span>
                            <span>Cost: {formatCurrency(Number(ticket.totalCost) || 0)}</span>
                            <span>Operator: {ticket.operatorName}</span>
                          </div>
                        </div>
                        <Button size="sm" variant="outline">
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
