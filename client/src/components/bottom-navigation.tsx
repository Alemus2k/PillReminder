import { Home, Plus, List } from "lucide-react";
import { useLocation } from "wouter";

export default function BottomNavigation() {
  const [location, setLocation] = useLocation();

  const navItems = [
    { path: "/", icon: Home, label: "Home", testId: "nav-home" },
    { path: "/add", icon: Plus, label: "Add", testId: "nav-add" },
    { path: "/all", icon: List, label: "All Meds", testId: "nav-all" },
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white border-t-2 border-gray-200 px-6 py-4">
      <div className="flex justify-around items-center">
        {navItems.map((item) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={`flex flex-col items-center space-y-1 touch-target p-2 ${
                isActive ? "text-primary" : "text-gray-500"
              }`}
              data-testid={item.testId}
            >
              <Icon className="w-6 h-6" />
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
