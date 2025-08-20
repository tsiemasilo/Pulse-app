import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import UserAccessRequestModal from "@/components/UserAccessRequestModal";
import { Link } from "wouter";

export default function Dashboard() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: pendingRequests } = useQuery({
    queryKey: ["/api/user-access-requests/pending"],
  });

  const statsCards = [
    {
      title: "Total Employees",
      value: stats?.totalEmployees || 0,
      change: "+12% from last month",
      icon: "fas fa-users",
      color: "primary",
    },
    {
      title: "Present Today",
      value: stats?.presentToday || 0,
      change: "87% attendance rate",
      icon: "fas fa-check-circle",
      color: "success",
    },
    {
      title: "Pending Requests",
      value: stats?.pendingRequests || 0,
      change: `${pendingRequests?.length || 0} urgent approvals`,
      icon: "fas fa-exclamation-triangle",
      color: "warning",
    },
    {
      title: "Assets Checked Out",
      value: stats?.assetsCheckedOut || 0,
      change: "95% allocation rate",
      icon: "fas fa-laptop",
      color: "purple",
    },
  ];

  if (statsLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-20 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((card, index) => (
          <Card key={index} className="bg-surface shadow-sm border border-gray-200" data-testid={`card-stat-${card.title.toLowerCase().replace(/\s+/g, '-')}`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-secondary" data-testid={`text-stat-title-${index}`}>
                    {card.title}
                  </p>
                  <p className="text-3xl font-bold text-gray-900" data-testid={`text-stat-value-${index}`}>
                    {card.value.toLocaleString()}
                  </p>
                  <p className="text-sm text-success mt-1" data-testid={`text-stat-change-${index}`}>
                    <i className="fas fa-arrow-up text-xs"></i> {card.change}
                  </p>
                </div>
                <div className={`w-12 h-12 ${
                  card.color === 'primary' ? 'bg-primary/10' :
                  card.color === 'success' ? 'bg-success/10' :
                  card.color === 'warning' ? 'bg-warning/10' :
                  'bg-purple-100'
                } rounded-lg flex items-center justify-center`}>
                  <i className={`${card.icon} ${
                    card.color === 'primary' ? 'text-primary' :
                    card.color === 'success' ? 'text-success' :
                    card.color === 'warning' ? 'text-warning' :
                    'text-purple-600'
                  } text-xl`}></i>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card className="bg-surface shadow-sm border border-gray-200">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4" data-testid="text-quick-actions-title">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center justify-center space-x-3 bg-primary text-white hover:bg-primary-dark"
              size="lg"
              data-testid="button-new-user-request"
            >
              <i className="fas fa-user-plus text-lg"></i>
              <span className="font-medium">New User Request</span>
            </Button>
            <Link href="/attendance">
              <Button 
                className="w-full flex items-center justify-center space-x-3 bg-success text-white hover:bg-green-600"
                size="lg"
                data-testid="button-view-attendance"
              >
                <i className="fas fa-clock text-lg"></i>
                <span className="font-medium">View Attendance</span>
              </Button>
            </Link>
            <Link href="/assets">
              <Button 
                className="w-full flex items-center justify-center space-x-3 bg-purple-600 text-white hover:bg-purple-700"
                size="lg"
                data-testid="button-manage-assets"
              >
                <i className="fas fa-laptop text-lg"></i>
                <span className="font-medium">Manage Assets</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity & Pending Approvals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card className="bg-surface shadow-sm border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900" data-testid="text-recent-activity-title">
                Recent Activity
              </h3>
              <Button variant="ghost" size="sm" data-testid="button-view-all-activity">
                View All
              </Button>
            </div>
            
            <div className="space-y-4" data-testid="list-recent-activity">
              {/* Placeholder for recent activity - will be populated from API */}
              <div className="text-center text-gray-500 py-8">
                <i className="fas fa-clock text-2xl mb-2"></i>
                <p>No recent activity to display</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pending Approvals */}
        <Card className="bg-surface shadow-sm border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900" data-testid="text-pending-approvals-title">
                Pending Approvals
              </h3>
              <span className="bg-warning/10 text-warning text-xs font-medium px-2 py-1 rounded-full" data-testid="text-urgent-count">
                {Array.isArray(pendingRequests) ? pendingRequests.filter((r: any) => r.requestType === 'new_access').length : 0} Urgent
              </span>
            </div>

            <div className="space-y-4" data-testid="list-pending-approvals">
              {Array.isArray(pendingRequests) ? pendingRequests.slice(0, 3).map((request: any) => (
                <div key={request.id} className="border border-gray-200 rounded-lg p-4" data-testid={`card-pending-request-${request.id}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900" data-testid={`text-request-type-${request.id}`}>
                        {request.requestType === 'new_access' ? 'New User Access Request' :
                         request.requestType === 'role_change' ? 'Role Change Request' :
                         request.requestType === 'termination' ? 'Termination Request' :
                         'Workgroup Request'}
                      </h4>
                      <p className="text-sm text-secondary mt-1" data-testid={`text-request-user-${request.id}`}>
                        {request.fullName} - {request.department}
                      </p>
                      <p className="text-xs text-gray-500 mt-2" data-testid={`text-request-date-${request.id}`}>
                        Requested: {new Date(request.createdAt || '').toLocaleDateString()}
                      </p>
                    </div>
                    <span className="bg-error/10 text-error text-xs font-medium px-2 py-1 rounded-full" data-testid={`badge-request-priority-${request.id}`}>
                      {request.requestType === 'new_access' ? 'Urgent' : 'Normal'}
                    </span>
                  </div>
                  <div className="flex space-x-2 mt-3">
                    <Link href="/user-access">
                      <Button size="sm" className="flex-1" data-testid={`button-approve-${request.id}`}>
                        Review
                      </Button>
                    </Link>
                  </div>
                </div>
              )) : []}
              
              {(!Array.isArray(pendingRequests) || pendingRequests.length === 0) && (
                <div className="text-center text-gray-500 py-8">
                  <i className="fas fa-check-circle text-2xl mb-2"></i>
                  <p>No pending approvals</p>
                </div>
              )}
            </div>

            {pendingRequests && pendingRequests.length > 3 && (
              <Link href="/user-access">
                <Button variant="ghost" className="w-full mt-4" data-testid="button-view-all-approvals">
                  View All Pending Approvals ({pendingRequests.length})
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      </div>

      <UserAccessRequestModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}
