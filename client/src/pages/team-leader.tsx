import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowLeft, CheckCircle, Clock, Eye, User, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Ticket } from "@shared/schema";
import { getRelativeTime, getStatusColor, getTypeColor } from "@/lib/utils";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import sanpacLogo from "@assets/download_1754462508136.png";

const authorizationSchema = z.object({
  authorizedBy: z.string().min(1, "Authorizer name is required"),
  estimatedCost: z.string().min(1, "Estimated cost is required"),
  assignedTechnician: z.string().min(1, "Technician assignment is required"),
  authorizationNotes: z.string().min(1, "Authorization notes are required"),
});

type AuthorizationFormData = z.infer<typeof authorizationSchema>;

export default function TeamLeader() {
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: tickets = [] } = useQuery<Ticket[]>({
    queryKey: ['/api/tickets'],
  });

  const form = useForm<AuthorizationFormData>({
    resolver: zodResolver(authorizationSchema),
    defaultValues: {
      authorizedBy: "",
      estimatedCost: "",
      assignedTechnician: "",
      authorizationNotes: "",
    },
  });

  const authorizationMutation = useMutation({
    mutationFn: async (data: AuthorizationFormData & { ticketId: number }) => {
      return apiRequest('PATCH', `/api/tickets/${data.ticketId}`, {
        status: 'authorized',
        teamLeaderData: {
          authorizedBy: data.authorizedBy,
          estimatedCost: data.estimatedCost,
          assignedTechnician: data.assignedTechnician,
          authorizationNotes: data.authorizationNotes,
        },
        assignedTechnician: data.assignedTechnician,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tickets'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      setIsAuthDialogOpen(false);
      form.reset();
      toast({
        title: "Work Authorized",
        description: "Ticket has been authorized and assigned to technician.",
      });
    },
    onError: () => {
      toast({
        title: "Authorization Failed", 
        description: "Failed to authorize work. Please try again.",
        variant: "destructive",
      });
    },
  });

  const pendingAuthorization = tickets.filter(ticket => ticket.status === 'created');
  const pendingReview = tickets.filter(ticket => ticket.status === 'completed');

  const handleAuthorize = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    form.reset();
    setIsAuthDialogOpen(true);
  };

  const onSubmitAuthorization = (data: AuthorizationFormData) => {
    if (!selectedTicket) return;
    authorizationMutation.mutate({
      ...data,
      ticketId: selectedTicket.id,
    });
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
                              <Button 
                                size="sm" 
                                className="bg-green-600 hover:bg-green-700"
                                onClick={() => handleAuthorize(ticket)}
                              >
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

        {/* Authorization Dialog */}
        <Dialog open={isAuthDialogOpen} onOpenChange={setIsAuthDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span>Authorize Work</span>
              </DialogTitle>
              <div className="text-sm text-gray-600">
                Complete the authorization form to approve this maintenance work and assign a technician.
              </div>
            </DialogHeader>
            
            {selectedTicket && (
              <div className="space-y-4">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="font-medium text-gray-900">{selectedTicket.ticketNumber}</p>
                  <p className="text-sm text-gray-600">{selectedTicket.machineName}</p>
                  <p className="text-sm text-gray-500 mt-1">{selectedTicket.problemDescription}</p>
                </div>

                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmitAuthorization)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="authorizedBy"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center space-x-1">
                            <User className="w-4 h-4" />
                            <span>Authorized By</span>
                          </FormLabel>
                          <FormControl>
                            <Input placeholder="Your full name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="assignedTechnician"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Assign Technician</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select technician" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Peter Mwangi">Peter Mwangi</SelectItem>
                              <SelectItem value="Samuel Ochieng">Samuel Ochieng</SelectItem>
                              <SelectItem value="Francis Mutua">Francis Mutua</SelectItem>
                              <SelectItem value="John Kiprotich">John Kiprotich</SelectItem>
                              <SelectItem value="David Wanjiku">David Wanjiku</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="estimatedCost"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center space-x-1">
                            <DollarSign className="w-4 h-4" />
                            <span>Estimated Cost (KSh) - Stores Section Only</span>
                          </FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="25000" {...field} />
                          </FormControl>
                          <p className="text-xs text-gray-500">Cost estimate for stores/parts procurement only</p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="authorizationNotes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Authorization Notes</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Provide authorization details and instructions..."
                              className="resize-none"
                              rows={3}
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex space-x-3 pt-4">
                      <Button 
                        type="submit" 
                        className="flex-1 bg-green-600 hover:bg-green-700"
                        disabled={authorizationMutation.isPending}
                      >
                        {authorizationMutation.isPending ? "Authorizing..." : "Authorize Work"}
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setIsAuthDialogOpen(false)}
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </Form>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
