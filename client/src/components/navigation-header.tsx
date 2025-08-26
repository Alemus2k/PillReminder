import { ArrowLeft, Menu } from "lucide-react";
import { useLocation } from "wouter";

interface NavigationHeaderProps {
  title: string;
  showBackButton?: boolean;
  onBackClick?: () => void;
}

export default function NavigationHeader({ title, showBackButton, onBackClick }: NavigationHeaderProps) {
  const [, setLocation] = useLocation();

  const handleBackClick = () => {
    if (onBackClick) {
      onBackClick();
    } else {
      setLocation("/");
    }
  };

  return (
    <header className="bg-primary text-white p-6 sticky top-0 z-50">
      <div className="flex items-center justify-between">
        {showBackButton ? (
          <button 
            onClick={handleBackClick}
            className="touch-target rounded-lg p-3 bg-primary-dark"
            data-testid="button-back"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
        ) : (
          <div className="w-14" />
        )}
        
        <h1 className="font-heading font-bold text-xxl flex-1 text-center" data-testid="text-header-title">
          {title}
        </h1>
        
        <button className="touch-target rounded-lg p-3 bg-primary-dark" data-testid="button-menu">
          <Menu className="w-6 h-6" />
        </button>
      </div>
    </header>
  );
}
