import { Bell, Check, Clock } from "lucide-react";
import { type Medication, type MedicationLog } from "@shared/schema";

interface ActiveReminderProps {
  medication: Medication;
  log: MedicationLog;
  onMarkTaken: () => void;
  onSnooze: () => void;
}

export default function ActiveReminder({ medication, log, onMarkTaken, onSnooze }: ActiveReminderProps) {
  return (
    <div className="bg-destructive text-white p-6 rounded-2xl alert-pulse" data-testid="alert-active-reminder">
      <div className="flex items-center space-x-4">
        <div className="text-4xl">
          <Bell className="w-10 h-10" />
        </div>
        <div className="flex-1">
          <div className="text-xl font-bold">Time for Medication!</div>
          <div className="text-lg" data-testid="text-reminder-medication">
            {medication.name} {medication.dosage}
          </div>
          <div className="text-base opacity-90" data-testid="text-reminder-time">
            Please take your medication now
          </div>
        </div>
      </div>
      <div className="flex space-x-4 mt-4">
        <button 
          onClick={onMarkTaken}
          className="flex-1 bg-white text-destructive font-bold py-4 px-6 rounded-xl touch-target text-lg"
          data-testid="button-mark-taken"
        >
          <Check className="w-5 h-5 mr-2 inline" />
          Yes, I Took It
        </button>
        <button 
          onClick={onSnooze}
          className="flex-1 bg-destructive-dark text-white font-bold py-4 px-6 rounded-xl touch-target text-lg"
          data-testid="button-snooze"
        >
          <Clock className="w-5 h-5 mr-2 inline" />
          Remind Later
        </button>
      </div>
    </div>
  );
}
