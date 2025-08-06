import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Calendar, CheckCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Ticket } from "@shared/schema";
import { getRelativeTime, getStatusColor, getTypeColor } from "@/lib/utils";

export default function RecentTickets() {
  const { data: tickets = [] } = useQuery<Ticket[]>({
    queryKey: ['/api/tickets'],
  });

  const recentTickets = tickets.slice(0, 3);

  const getTicketIcon = (type: string) => {
    switch (type) {
      case 'breakdown':
        return AlertTriangle;
      case 'planned':
        return Calendar;
      default:
        return CheckCircle;
    }
  };

  const getTicketIconColor = (type: string) => {
    switch (type) {
      case 'breakdown':
        return 'bg-red-100 text-red-600';
      case 'planned':
        return 'bg-blue-100 text-blue-600';
      default:
        return 'bg-green-100 text-green-600';
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Recent Tickets</h2>
          <Button variant="ghost" className="text-sanpac-navy hover:text-sanpac-navy-dark">
            View All
          </Button>
        </div>
        
        <div className="space-y-4">
          {recentTickets.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No tickets found</p>
            </div>
          ) : (
            recentTickets.map((ticket) => {
              const Icon = getTicketIcon(ticket.type);
              const iconColorClass = getTicketIconColor(ticket.type);
              
              return (
                <div key={ticket.id} className="flex items-center space-x-4 p-3 rounded-lg bg-gray-50">
                  <div className="flex-shrink-0">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconColorClass}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{ticket.ticketNumber}</p>
                    <p className="text-sm text-gray-500 truncate">{ticket.machineName} - {ticket.problemDescription}</p>
                    <p className="text-xs text-gray-400">{getRelativeTime(ticket.createdAt || new Date())}</p>
                  </div>
                  <div className="flex-shrink-0">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                      {ticket.status === 'created' ? 'New' : 
                       ticket.status === 'in-progress' ? 'In Progress' :
                       ticket.status === 'completed' ? 'Completed' :
                       ticket.status}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
