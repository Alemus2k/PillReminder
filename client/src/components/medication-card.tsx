import { Clock, Check, TriangleAlert } from "lucide-react";
import { type Medication, type MedicationLog } from "@shared/schema";

interface MedicationCardProps {
  medication: Medication;
  logs: MedicationLog[];
  onStatusUpdate?: (medicationId: string, logId: string, status: 'taken' | 'missed') => void;
}

export default function MedicationCard({ medication, logs, onStatusUpdate }: MedicationCardProps) {
  // Find the next scheduled log for this medication
  const nextLog = logs
    .filter(log => log.medicationId === medication.id && log.status === 'scheduled')
    .sort((a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime())[0];

  // Get today's logs for this medication
  const todaysLogs = logs.filter(log => log.medicationId === medication.id);
  const takenLogs = todaysLogs.filter(log => log.status === 'taken');
  const missedLogs = todaysLogs.filter(log => log.status === 'missed');

  const getStatusDisplay = () => {
    if (missedLogs.length > 0) {
      const lastMissed = missedLogs[missedLogs.length - 1];
      return {
        icon: TriangleAlert,
        color: "text-orange-500",
        bgColor: "bg-orange-500",
        text: `Missed: ${new Date(lastMissed.scheduledTime).toLocaleTimeString('en-US', { 
          hour: 'numeric', 
          minute: '2-digit',
          hour12: true,
          timeZone: 'UTC'
        })}`,
        status: "Missed" as const
      };
    }
    
    if (takenLogs.length === medication.reminderTimes.length) {
      return {
        icon: Check,
        color: "text-success",
        bgColor: "bg-success",
        text: "All taken today",
        status: "Taken" as const
      };
    }
    
    if (nextLog) {
      return {
        icon: Clock,
        color: "text-primary",
        bgColor: "bg-gray-300",
        text: `Next: ${new Date(nextLog.scheduledTime).toLocaleTimeString('en-US', { 
          hour: 'numeric', 
          minute: '2-digit',
          hour12: true,
          timeZone: 'UTC'
        })}`,
        status: "Scheduled" as const
      };
    }

    if (todaysLogs.length === 0) {
      return {
        icon: Clock,
        color: "text-gray-400",
        bgColor: "bg-gray-300",
        text: `Scheduled: ${medication.reminderTimes.map(t => {
          const [h, m] = t.split(':').map(Number);
          const d = new Date();
          d.setHours(h, m, 0, 0);
          return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
        }).join(', ')}`,
        status: "Scheduled" as const
      };
    }
    
    return {
      icon: Check,
      color: "text-success",
      bgColor: "bg-success",
      text: "All taken today",
      status: "Taken" as const
    };
  };

  const statusDisplay = getStatusDisplay();
  const StatusIcon = statusDisplay.icon;

  return (
    <div className="medication-card bg-white border-2 border-gray-200 rounded-2xl p-6 card-shadow">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h3 className="font-bold text-xl" data-testid={`text-medication-name-${medication.id}`}>
            {medication.name}
          </h3>
          <p className="text-gray-600" data-testid={`text-medication-dosage-${medication.id}`}>
            {medication.dosage}
          </p>
          <div className="flex items-center mt-2">
            <Clock className={`w-5 h-5 mr-2 ${statusDisplay.color}`} />
            <span className="font-medium" data-testid={`text-medication-status-${medication.id}`}>
              {statusDisplay.text}
            </span>
          </div>
        </div>
        <div className="text-center">
          <div className={`w-16 h-16 ${statusDisplay.bgColor} rounded-full flex items-center justify-center text-white text-xl`}>
            <StatusIcon className="w-6 h-6" />
          </div>
          <div className={`text-sm mt-1 font-medium ${statusDisplay.color}`}>
            {statusDisplay.status}
          </div>
        </div>
      </div>
    </div>
  );
}
