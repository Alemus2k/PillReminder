import { useState, useEffect } from "react";

export default function TimeDisplay() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className="bg-secondary text-white p-6 rounded-2xl text-center">
      <div className="text-lg font-medium">Today</div>
      <div className="text-xxxl font-bold font-heading" data-testid="text-current-time">
        {formatTime(currentTime)}
      </div>
      <div className="text-base" data-testid="text-current-date">
        {formatDate(currentTime)}
      </div>
    </div>
  );
}
