import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

export default function TopHeader() {
  const { user } = useAuth();

  const getInitials = (user: any) => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user?.email) {
      return user.email.substring(0, 2).toUpperCase();
    }
    return "U";
  };

  const getDisplayName = (user: any) => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    return user?.email || "User";
  };

  return (
    <header className="bg-surface shadow-sm border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button className="lg:hidden text-gray-600 hover:text-gray-900" data-testid="button-toggle-sidebar">
            <i className="fas fa-bars text-xl"></i>
          </button>
          <div>
            <h2 className="text-2xl font-semibold text-gray-900" data-testid="text-page-title">Dashboard</h2>
            <p className="text-sm text-secondary" data-testid="text-welcome-message">
              Welcome back, <span>{getDisplayName(user)}</span>
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Notification Bell */}
          <div className="relative">
            <button className="text-gray-600 hover:text-gray-900 relative" data-testid="button-notifications">
              <i className="fas fa-bell text-xl"></i>
              <span className="absolute -top-1 -right-1 bg-error text-white text-xs rounded-full w-5 h-5 flex items-center justify-center" data-testid="text-notification-count">
                3
              </span>
            </button>
          </div>
          
          {/* User Menu */}
          <div className="relative">
            <div className="flex items-center space-x-3 bg-gray-50 rounded-lg px-3 py-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium" data-testid="text-user-initials">
                  {getInitials(user)}
                </span>
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-sm font-medium text-gray-900" data-testid="text-user-name">
                  {getDisplayName(user)}
                </p>
                <p className="text-xs text-secondary" data-testid="text-user-role">
                  User
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.location.href = "/api/logout"}
                className="text-xs"
                data-testid="button-logout"
              >
                <i className="fas fa-sign-out-alt mr-1"></i>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
