import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowLeft, Settings, Clock, User, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Ticket } from "@shared/schema";
import { getRelativeTime, getStatusColor, getTypeColor } from "@/lib/utils";
import TicketModal from "@/components/ticket-modal";

export default function Technician() {
  const [showPlannedModal, setShowPlannedModal] = useState(false);

  const { data: tickets = [] } = useQuery<Ticket[]>({
    queryKey: ['/api/tickets'],
  });

  const myTickets = tickets.filter(ticket => 
    ticket.status === 'authorized' || 
    ticket.status === 'in-progress' ||
    ticket.assignedTechnician === 'Current User' // This would be dynamic in real app
  );

  const breakdownTickets = myTickets.filter(ticket => ticket.type === 'breakdown');
  const plannedTickets = myTickets.filter(ticket => ticket.type === 'planned');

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
                <div className="bg-green-100 p-2 rounded-lg">
                  <Settings className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Technician Portal</h1>
                  <p className="text-sm text-gray-500">Execute maintenance work and manage tasks</p>
                </div>
              </div>
            </div>
            <Button 
              onClick={() => setShowPlannedModal(true)}
              className="bg-sanpac-navy hover:bg-sanpac-navy-dark"
            >
              Create Planned Maintenance
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="breakdown" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="breakdown">Breakdown Tickets ({breakdownTickets.length})</TabsTrigger>
            <TabsTrigger value="planned">Planned Maintenance ({plannedTickets.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="breakdown" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="w-5 h-5 text-red-600" />
                  <span>Breakdown Tickets - Immediate Action Required</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {breakdownTickets.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500" />
                    <p>No breakdown tickets assigned</p>
                    <p className="text-sm">All systems running smoothly!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {breakdownTickets.map((ticket) => (
                      <Card key={ticket.id} className="border-l-4 border-l-red-500">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <h3 className="font-semibold text-gray-900">{ticket.ticketNumber}</h3>
                                <Badge className={getStatusColor(ticket.status)}>
                                  {ticket.status}
                                </Badge>
                                <Badge className={getTypeColor(ticket.type)}>
                                  {ticket.type}
                                </Badge>
                              </div>
                              <p className="text-gray-600 mb-2">
                                <strong>Machine:</strong> {ticket.machineName}
                              </p>
                              <p className="text-gray-600 mb-2">
                                <strong>Issue:</strong> {ticket.problemDescription}
                              </p>
                              <p className="text-sm text-gray-500">
                                Reported by {ticket.operatorName} • {getRelativeTime(ticket.createdAt || new Date())}
                              </p>
                            </div>
                            <div className="flex flex-col space-y-2">
                              {ticket.status === 'authorized' && (
                                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                                  Start Work
                                </Button>
                              )}
                              {ticket.status === 'in-progress' && (
                                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                  Complete Work
                                </Button>
                              )}
                              <Button size="sm" variant="outline">
                                View Details
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="planned" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="w-5 h-5 text-blue-600" />
                  <span>Planned Maintenance Tasks</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {plannedTickets.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Settings className="w-12 h-12 mx-auto mb-4 text-blue-500" />
                    <p>No planned maintenance scheduled</p>
                    <p className="text-sm">Create new maintenance plans as needed</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {plannedTickets.map((ticket) => (
                      <Card key={ticket.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <h3 className="font-semibold text-gray-900">{ticket.ticketNumber}</h3>
                                <Badge className={getStatusColor(ticket.status)}>
                                  {ticket.status}
                                </Badge>
                                <Badge className={getTypeColor(ticket.type)}>
                                  {ticket.type}
                                </Badge>
                              </div>
                              <p className="text-gray-600 mb-2">
                                <strong>Machine:</strong> {ticket.machineName}
                              </p>
                              <p className="text-gray-600 mb-2">
                                <strong>Maintenance:</strong> {ticket.problemDescription}
                              </p>
                              <p className="text-sm text-gray-500">
                                Planned by {ticket.operatorName} • {getRelativeTime(ticket.createdAt || new Date())}
                              </p>
                            </div>
                            <div className="flex flex-col space-y-2">
                              {ticket.status === 'created' && (
                                <Button size="sm" variant="outline">
                                  Awaiting Authorization
                                </Button>
                              )}
                              {ticket.status === 'authorized' && (
                                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                                  Start Maintenance
                                </Button>
                              )}
                              {ticket.status === 'in-progress' && (
                                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                  Complete Work
                                </Button>
                              )}
                              <Button size="sm" variant="outline">
                                View Details
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <TicketModal
        open={showPlannedModal}
        onOpenChange={setShowPlannedModal}
        type="planned"
      />
    </div>
  );
}
