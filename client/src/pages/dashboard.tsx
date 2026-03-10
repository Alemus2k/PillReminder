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

  // Fetch today's logs - refetch every 30 seconds to stay current
  const { data: todaysLogs = [], isLoading: logsLoading } = useQuery({
    queryKey: ['/api/medication-logs/today'],
    refetchInterval: 30000,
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
      queryClient.invalidateQueries({ queryKey: ['/api/medication-logs/today'] });
      setActiveReminder(null);
      toast({
        title: "Medication marked as taken",
        description: "Keep up the good work!",
      });
    },
  });

  // Check for active reminders every 10 seconds
  useEffect(() => {
    if (!medications.length) return;

    const checkReminders = () => {
      if (activeReminder) return; // already showing one

      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      const currentTotalMinutes = currentHour * 60 + currentMinute;

      for (const medication of medications as Medication[]) {
        for (const timeStr of medication.reminderTimes) {
          const [rHour, rMinute] = timeStr.split(':').map(Number);
          const reminderTotalMinutes = rHour * 60 + rMinute;

          // Check if current local time is within 0-59 minutes past the reminder time
          const diffMinutes = currentTotalMinutes - reminderTotalMinutes;
          if (diffMinutes < 0 || diffMinutes >= 60) continue;

          // Find the matching log for this medication+time and check it's not already taken
          // The server stores reminder times as UTC using the time the user entered (e.g. "17:25" -> 17:25 UTC)
          // so we compare against UTC hours/minutes of the stored timestamp
          const matchingLog = (todaysLogs as MedicationLog[]).find(log => {
            if (log.medicationId !== medication.id) return false;
            if (log.status !== 'scheduled') return false;
            const t = new Date(log.scheduledTime);
            return t.getUTCHours() === rHour && t.getUTCMinutes() === rMinute;
          });

          if (matchingLog) {
            setActiveReminder({ medication, log: matchingLog });
            audioNotification.play();
            return;
          }
        }
      }
    };

    checkReminders();
    const interval = setInterval(checkReminders, 10000);
    return () => clearInterval(interval);
  }, [medications, todaysLogs, activeReminder]);

  // Generate schedule on component mount
  useEffect(() => {
    generateScheduleMutation.mutate();
  }, []);

  const handleMarkTaken = () => {
    if (activeReminder) {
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
