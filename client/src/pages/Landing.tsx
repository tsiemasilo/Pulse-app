import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-primary/10 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6 text-center">
          <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center mx-auto mb-6">
            <i className="fas fa-heartbeat text-white text-2xl"></i>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="text-app-title">
            Pulse
          </h1>
          <p className="text-secondary mb-6" data-testid="text-app-subtitle">
            Enterprise Management System
          </p>
          
          <p className="text-sm text-gray-600 mb-8" data-testid="text-login-prompt">
            Streamline your business operations with comprehensive user access management, 
            attendance tracking, and asset management in one powerful platform.
          </p>
          
          <Button 
            onClick={() => window.location.href = '/api/login'}
            className="w-full"
            size="lg"
            data-testid="button-login"
          >
            <i className="fas fa-sign-in-alt mr-2"></i>
            Sign In to Continue
          </Button>
          
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Key Features</h3>
            <ul className="text-xs text-gray-600 space-y-1 text-left">
              <li>• User Access Management & Approval Workflows</li>
              <li>• Real-time Attendance Tracking</li>
              <li>• Asset Management & Booking System</li>
              <li>• Comprehensive Reporting & Analytics</li>
              <li>• Role-based Security & Permissions</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
