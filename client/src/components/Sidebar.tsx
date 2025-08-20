import { Link, useLocation } from "wouter";

export default function Sidebar() {
  const [location] = useLocation();

  const menuItems = [
    { path: "/", icon: "fas fa-tachometer-alt", label: "Dashboard" },
    { path: "/user-access", icon: "fas fa-users-cog", label: "User Access Management" },
    { path: "/attendance", icon: "fas fa-clock", label: "Attendance Management" },
    { path: "/assets", icon: "fas fa-laptop", label: "Asset Management" },
    { path: "/software-licenses", icon: "fas fa-key", label: "Software Licenses" },
    { path: "/headcount", icon: "fas fa-users", label: "Head Count Management" },
    { path: "/workgroups", icon: "fas fa-sitemap", label: "Workgroup Management" },
    { path: "/reports", icon: "fas fa-chart-bar", label: "Reports" },
  ];

  const adminItems = [
    { path: "/settings", icon: "fas fa-cog", label: "System Settings" },
    { path: "/roles", icon: "fas fa-shield-alt", label: "Role Management" },
  ];

  return (
    <aside className="bg-surface shadow-lg w-64 fixed h-full z-30 transform transition-transform duration-300 ease-in-out lg:translate-x-0 flex flex-col">
      <div className="p-6 border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <i className="fas fa-heartbeat text-white text-xl"></i>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Pulse</h1>
            <p className="text-sm text-secondary">Enterprise System</p>
          </div>
        </div>
      </div>
      
      <nav className="mt-6 flex-1 overflow-y-auto pb-6">
        <div className="px-6 mb-6">
          <h3 className="text-xs font-semibold text-secondary uppercase tracking-wider">Main Menu</h3>
        </div>
        
        <ul className="space-y-1 px-3">
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link 
                href={item.path}
                className={`nav-item ${location === item.path ? 'active' : ''}`}
                data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <i className={item.icon}></i>
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="px-6 mt-8 mb-4">
          <h3 className="text-xs font-semibold text-secondary uppercase tracking-wider">Admin</h3>
        </div>
        
        <ul className="space-y-1 px-3 pb-4">
          {adminItems.map((item) => (
            <li key={item.path}>
              <Link 
                href={item.path}
                className={`nav-item ${location === item.path ? 'active' : ''}`}
                data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <i className={item.icon}></i>
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
