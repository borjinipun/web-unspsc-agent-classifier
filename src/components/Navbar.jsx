import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  Key,
  Upload,
  FileText,
  CreditCard,
  LogOut,
  User,
  ChevronRight,
} from "lucide-react";

export function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (!isAuthenticated) return null;

  const navItems = [
    { path: "/", label: "Overview", icon: LayoutDashboard },
    { path: "/api-keys", label: "API Keys", icon: Key },
    { path: "/bulk", label: "Bulk Upload", icon: Upload },
    { path: "/logs", label: "Logs", icon: FileText },
    { path: "/billing", label: "Billing", icon: CreditCard },
    { path: "/docs", label: "Docs", icon: ChevronRight },
  ];

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-unspsc-600 rounded-lg flex items-center justify-center text-white font-bold">
              U
            </div>
            <span className="font-bold text-lg tracking-tight text-gray-900">
              UNSPSC AI Classifier
            </span>
          </div>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-gray-100 hover:text-unspsc-600 text-gray-600"
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-medium text-gray-900">{user?.email}</span>
              <span className="text-xs text-gray-500 capitalize">{user?.plan}</span>
            </div>
            <button
              onClick={logout}
              className="btn btn-outline text-sm"
            >
              <LogOut className="w-4 h-4 mr-2" /> Sign out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export function AuthLayout({ children }) {
  const { user } = useAuth();

  if (!user) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-unspsc-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
