import { ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardStats } from "@/lib/types";

interface WorkflowStatusProps {
  stats?: DashboardStats;
}

export default function WorkflowStatus({ stats }: WorkflowStatusProps) {
  const workflowItems = [
    {
      label: "Pending Authorizations",
      count: stats?.pendingAuthorizations || 0,
      color: "bg-yellow-100 text-yellow-800"
    },
    {
      label: "Work in Progress",
      count: stats?.workInProgress || 0,
      color: "bg-blue-100 text-blue-800"
    },
    {
      label: "Pending Review",
      count: stats?.pendingReview || 0,
      color: "bg-purple-100 text-purple-800"
    },
    {
      label: "Director Approval",
      count: stats?.directorApproval || 0,
      color: "bg-yellow-100 text-yellow-800"
    }
  ];

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Workflow Status</h2>
        
        <div className="space-y-4">
          {workflowItems.map((item, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${item.color}`}>
                  <span className="text-xs font-semibold">{item.count}</span>
                </div>
                <span className="text-sm text-gray-600">{item.label}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
