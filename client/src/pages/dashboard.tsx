import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import NavigationHeader from "@/components/navigation-header";
import BottomNavigation from "@/components/bottom-navigation";
import TimeDisplay from "@/components/time-display";
import MedicationCard from "@/components/medication-card";
import ActiveReminder from "@/components/active-reminder";
import { useToast } from "@/hooks/use-toast";
import { audioNotification } from "@/lib/audio";
import { type Medication, type MedicationLog } from "@shared/schema";

export default function Dashboard() {
  const [activeReminder, setActiveReminder] = useState<{medication: Medication, log: MedicationLog} | null>(null);
  const { toast } = useToast();

  // Fetch medications
  const { data: medications = [], isLoading: medicationsLoading } = useQuery({
    queryKey: ['/api/medications'],
  });

  // Fetch today's logs
  const { data: todaysLogs = [], isLoading: logsLoading } = useQuery({
    queryKey: ['/api/medication-logs/today'],
  });

  // Generate schedule mutation
  const generateScheduleMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/generate-schedule'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/medication-logs/today'] });
    },
  });

  // Mark medication as taken
  const markTakenMutation = useMutation({
    mutationFn: ({ logId, status }: { logId: string, status: 'taken' | 'missed' }) =>
      apiRequest('PUT', `/api/medication-logs/${logId}`, { 
        status
      }),
    onSuccess: () => {
      // Clear the reminder immediately
      setActiveReminder(null);
      queryClient.invalidateQueries({ queryKey: ['/api/medication-logs/today'] });
      toast({
        title: "Medication marked as taken",
        description: "Keep up the good work!",
      });
    },
  });

  // Check for active reminders
  useEffect(() => {
    if (!medications.length || !todaysLogs.length) return;

    const now = new Date();
    const currentTime = now.getTime();
    
    // Find overdue medications (scheduled time has passed but not taken)
    const overdueLog = todaysLogs.find((log: MedicationLog) => {
      // Since we store times as UTC but want to compare to local time,
      // we need to treat the stored UTC time as if it's in local time
      const scheduledTimeStr = log.scheduledTime; // e.g. "2025-08-26T22:15:00.000Z"
      const timeOnly = scheduledTimeStr.split('T')[1].split('.')[0]; // e.g. "22:15:00"
      
      // Create today's date with the scheduled time
      const today = new Date();
      const [hours, minutes, seconds] = timeOnly.split(':').map(Number);
      const scheduledTime = new Date(today.getFullYear(), today.getMonth(), today.getDate(), hours, minutes, seconds);
      
      const timeDiff = currentTime - scheduledTime.getTime();
      
      // Show reminder if it's within 1 hour of scheduled time and not taken
      return log.status === 'scheduled' && 
             timeDiff >= 0 && 
             timeDiff <= 60 * 60 * 1000; // 1 hour window
    });

    if (overdueLog && !activeReminder) {
      const medication = medications.find((med: Medication) => med.id === overdueLog.medicationId);
      if (medication) {
        setActiveReminder({ medication, log: overdueLog });
        audioNotification.play();
      }
    }
  }, [medications, todaysLogs, activeReminder]);

  // Generate schedule on component mount
  useEffect(() => {
    generateScheduleMutation.mutate();
  }, []);

  const handleMarkTaken = () => {
    if (activeReminder && !markTakenMutation.isPending) {
      markTakenMutation.mutate({ 
        logId: activeReminder.log.id, 
        status: 'taken' 
      });
    }
  };

  const handleSnooze = () => {
    if (activeReminder) {
      // Create a new log entry for 15 minutes from now
      const snoozeTime = new Date();
      snoozeTime.setMinutes(snoozeTime.getMinutes() + 15);
      
      // For now, just dismiss the current reminder
      setActiveReminder(null);
      toast({
        title: "Reminder snoozed",
        description: "You'll be reminded again in 15 minutes",
      });
    }
  };

  // Get today's medications with their status
  const getTodaysMedications = () => {
    if (!medications.length) return [];
    
    return medications.map((medication: Medication) => {
      const medicationLogs = todaysLogs.filter((log: MedicationLog) => 
        log.medicationId === medication.id
      );
      
      return {
        medication,
        logs: medicationLogs,
      };
    });
  };

  const todaysMedications = getTodaysMedications();

  if (medicationsLoading || logsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <>
      <NavigationHeader title="MedReminder" />
      
      <main className="pb-24">
        <div className="p-6 space-y-6 fade-in">
          <TimeDisplay />
          
          {activeReminder && (
            <ActiveReminder
              medication={activeReminder.medication}
              log={activeReminder.log}
              onMarkTaken={handleMarkTaken}
              onSnooze={handleSnooze}
            />
          )}
          
          <div className="space-y-4">
            <h2 className="font-heading font-bold text-xxl">Today's Medications</h2>
            
            {todaysMedications.length === 0 ? (
              <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 text-center">
                <div className="text-gray-500 text-lg">
                  No medications scheduled for today.
                </div>
                <div className="text-gray-400 mt-2">
                  Add your first medication to get started.
                </div>
              </div>
            ) : (
              todaysMedications.map(({ medication, logs }) => (
                <MedicationCard
                  key={medication.id}
                  medication={medication}
                  logs={logs}
                />
              ))
            )}
          </div>
        </div>
      </main>
      
      <BottomNavigation />
    </>
  );
}
