import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowLeft, Lightbulb, CheckCircle, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Ticket } from "@shared/schema";
import { getRelativeTime, getStatusColor, getTypeColor, formatCurrency } from "@/lib/utils";

export default function Engineer() {
  const { data: tickets = [] } = useQuery<Ticket[]>({
    queryKey: ['/api/tickets'],
  });

  const pendingEngineering = tickets.filter(ticket => ticket.status === 'reviewed');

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
                <div className="bg-orange-100 p-2 rounded-lg">
                  <Lightbulb className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Engineer Portal</h1>
                  <p className="text-sm text-gray-500">Technical review and engineering approval</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Lightbulb className="w-5 h-5 text-orange-600" />
              <span>Engineering Review Queue ({pendingEngineering.length})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingEngineering.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
                <p className="text-lg">No tickets pending engineering review</p>
                <p className="text-sm">All maintenance work has been technically approved</p>
              </div>
            ) : (
              <div className="space-y-6">
                {pendingEngineering.map((ticket) => (
                  <Card key={ticket.id} className="border-l-4 border-l-orange-500">
                    <CardContent className="p-6">
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Ticket Summary */}
                        <div className="lg:col-span-2">
                          <div className="flex items-center space-x-3 mb-4">
                            <h3 className="text-xl font-semibold text-gray-900">{ticket.ticketNumber}</h3>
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
                          
                          <div className="space-y-3">
                            <div>
                              <h4 className="font-semibold text-gray-800">Machine & Issue</h4>
                              <p className="text-gray-600">{ticket.machineName}</p>
                              <p className="text-gray-600">{ticket.problemDescription}</p>
                            </div>
                            
                            <div>
                              <h4 className="font-semibold text-gray-800">Work Performed</h4>
                              <p className="text-gray-600">
                                Technical work details would be displayed here from technician data
                              </p>
                            </div>
                            
                            <div>
                              <h4 className="font-semibold text-gray-800">Spare Parts Used</h4>
                              <p className="text-gray-600">
                                Spare parts details and costs would be displayed here
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        {/* Action Panel */}
                        <div className="space-y-4">
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <h4 className="font-semibold text-gray-800 mb-2">Workflow Timeline</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-gray-600">Reported:</span>
                                <span>{getRelativeTime(ticket.createdAt || new Date())}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Authorized:</span>
                                <span>{getRelativeTime(ticket.authorizedAt || new Date())}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Completed:</span>
                                <span>{getRelativeTime(ticket.completedAt || new Date())}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Total Cost:</span>
                                <span className="font-semibold">
                                  {formatCurrency(Number(ticket.totalCost) || 0)}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <Button className="w-full bg-green-600 hover:bg-green-700">
                              Approve for Director
                            </Button>
                            <Button variant="outline" className="w-full">
                              <Eye className="w-4 h-4 mr-2" />
                              Full Technical Review
                            </Button>
                            <Button variant="outline" className="w-full text-red-600 border-red-200 hover:bg-red-50">
                              Request Rework
                            </Button>
                          </div>
                        </div>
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
