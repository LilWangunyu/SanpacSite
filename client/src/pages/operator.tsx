import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, User, AlertTriangle } from "lucide-react";
import sanpacLogo from "@assets/download_1754462508136.png";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import TicketModal from "@/components/ticket-modal";

export default function Operator() {
  const [showTicketModal, setShowTicketModal] = useState(false);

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
                <div className="bg-blue-100 p-2 rounded-lg">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Operator Portal</h1>
                  <p className="text-sm text-gray-500">Report machine issues and breakdowns</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Report Breakdown */}
          <Card className="border-2 border-red-200 hover:border-red-300 transition-colors">
            <CardHeader className="bg-red-50">
              <CardTitle className="flex items-center space-x-3 text-red-700">
                <AlertTriangle className="w-6 h-6" />
                <span>Report Machine Breakdown</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <p className="text-gray-600 mb-6">
                Use this form to report urgent machine failures, safety issues, or any problems that require immediate attention.
              </p>
              <ul className="text-sm text-gray-600 mb-6 space-y-2">
                <li>• Machine not starting or stopping unexpectedly</li>
                <li>• Strange noises, vibrations, or smells</li>
                <li>• Safety hazards or risk of injury</li>
                <li>• Quality issues affecting production</li>
              </ul>
              <Button 
                onClick={() => setShowTicketModal(true)}
                className="w-full bg-red-600 hover:bg-red-700 text-white"
              >
                Report Breakdown
              </Button>
            </CardContent>
          </Card>

          {/* Information Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-gray-800">Important Information</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Emergency Procedures</h4>
                  <p className="text-sm text-gray-600">
                    For immediate safety hazards, stop the machine and contact the shift supervisor directly.
                  </p>
                </div>
                
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">What Happens Next</h4>
                  <ol className="text-sm text-gray-600 space-y-1">
                    <li>1. Your report is sent to the Team Leader</li>
                    <li>2. A technician will be assigned</li>
                    <li>3. You'll receive SMS updates on progress</li>
                    <li>4. Work completion will be confirmed</li>
                  </ol>
                </div>
                
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Contact Information</h4>
                  <p className="text-sm text-gray-600">
                    Shift Supervisor: Ext. 2001<br />
                    Maintenance Team: Ext. 2010<br />
                    Emergency: Ext. 911
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <TicketModal
        open={showTicketModal}
        onOpenChange={setShowTicketModal}
        type="breakdown"
      />
    </div>
  );
}
