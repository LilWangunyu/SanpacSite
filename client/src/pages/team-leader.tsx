import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowLeft, CheckCircle, Clock, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Ticket } from "@shared/schema";
import { getRelativeTime, getStatusColor, getTypeColor } from "@/lib/utils";

export default function TeamLeader() {
  const { data: tickets = [] } = useQuery<Ticket[]>({
    queryKey: ['/api/tickets'],
  });

  const pendingAuthorization = tickets.filter(ticket => ticket.status === 'created');
  const pendingReview = tickets.filter(ticket => ticket.status === 'completed');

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
                <div className="bg-purple-100 p-2 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Team Leader Portal</h1>
                  <p className="text-sm text-gray-500">Authorize work and review completed tasks</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="authorization" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="authorization">
              Pending Authorization ({pendingAuthorization.length})
            </TabsTrigger>
            <TabsTrigger value="review">
              Pending Review ({pendingReview.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="authorization" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="w-5 h-5 text-yellow-600" />
                  <span>Work Authorization Required</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pendingAuthorization.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500" />
                    <p>No tickets pending authorization</p>
                    <p className="text-sm">All work requests have been processed</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingAuthorization.map((ticket) => (
                      <Card key={ticket.id} className="border-l-4 border-l-yellow-500">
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
                                {ticket.priority === 'urgent' && (
                                  <Badge className="bg-red-100 text-red-800">URGENT</Badge>
                                )}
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
                              <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                Authorize Work
                              </Button>
                              <Button size="sm" variant="outline">
                                <Eye className="w-4 h-4 mr-1" />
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

          <TabsContent value="review" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Eye className="w-5 h-5 text-blue-600" />
                  <span>Completed Work Review</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pendingReview.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500" />
                    <p>No completed work pending review</p>
                    <p className="text-sm">All work has been reviewed and approved</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingReview.map((ticket) => (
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
                                <strong>Work Done:</strong> {ticket.problemDescription}
                              </p>
                              <p className="text-sm text-gray-500">
                                Completed by {ticket.completedBy || 'Technician'} • {getRelativeTime(ticket.completedAt || new Date())}
                              </p>
                            </div>
                            <div className="flex flex-col space-y-2">
                              <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                Approve Work
                              </Button>
                              <Button size="sm" variant="outline">
                                <Eye className="w-4 h-4 mr-1" />
                                Review Details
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
    </div>
  );
}
