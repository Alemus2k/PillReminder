import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Plus, Trash2, Save, X } from "lucide-react";
import { z } from "zod";
import { insertMedicationSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import NavigationHeader from "@/components/navigation-header";
import BottomNavigation from "@/components/bottom-navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const addMedicationFormSchema = insertMedicationSchema.extend({
  reminderTimes: z.array(z.string()).min(1, "At least one reminder time is required"),
});

type AddMedicationForm = z.infer<typeof addMedicationFormSchema>;

export default function AddMedication() {
  const [, setLocation] = useLocation();
  const [reminderTimes, setReminderTimes] = useState<string[]>(['']);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<AddMedicationForm>({
    resolver: zodResolver(addMedicationFormSchema),
    defaultValues: {
      name: '',
      dosage: '',
      reminderTimes: [''],
      timezone: 'America/Los_Angeles',
    },
  });

  const addMedicationMutation = useMutation({
    mutationFn: (data: AddMedicationForm) => 
      apiRequest('POST', '/api/medications', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/medications'] });
      queryClient.invalidateQueries({ queryKey: ['/api/medication-logs/today'] });
      toast({
        title: "Medication added successfully",
        description: "Your medication schedule has been updated",
      });
      setLocation('/');
    },
    onError: () => {
      toast({
        title: "Error adding medication",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const addReminderTime = () => {
    const newTimes = [...reminderTimes, ''];
    setReminderTimes(newTimes);
    setValue('reminderTimes', newTimes);
  };

  const removeReminderTime = (index: number) => {
    const newTimes = reminderTimes.filter((_, i) => i !== index);
    setReminderTimes(newTimes);
    setValue('reminderTimes', newTimes);
  };

  const updateReminderTime = (index: number, value: string) => {
    const newTimes = [...reminderTimes];
    newTimes[index] = value;
    setReminderTimes(newTimes);
    setValue('reminderTimes', newTimes);
  };

  const onSubmit = (data: AddMedicationForm) => {
    // Filter out empty reminder times
    const validTimes = data.reminderTimes.filter(time => time.trim() !== '');
    
    if (validTimes.length === 0) {
      toast({
        title: "Invalid reminder times",
        description: "Please add at least one reminder time",
        variant: "destructive",
      });
      return;
    }

    addMedicationMutation.mutate({
      ...data,
      reminderTimes: validTimes,
    });
  };

  return (
    <>
      <NavigationHeader 
        title="Add New Medication" 
        showBackButton 
        onBackClick={() => setLocation('/')}
      />
      
      <main className="pb-24">
        <div className="p-6 space-y-6 fade-in">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-lg font-semibold">
                Medication Name
              </Label>
              <Input
                id="name"
                {...register('name')}
                className="touch-target text-xl p-4 border-2"
                placeholder="Enter medication name"
                data-testid="input-medication-name"
              />
              {errors.name && (
                <p className="text-destructive text-sm" data-testid="error-medication-name">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="dosage" className="text-lg font-semibold">
                Dosage
              </Label>
              <Input
                id="dosage"
                {...register('dosage')}
                className="touch-target text-xl p-4 border-2"
                placeholder="e.g., 10mg - 1 tablet"
                data-testid="input-medication-dosage"
              />
              {errors.dosage && (
                <p className="text-destructive text-sm" data-testid="error-medication-dosage">
                  {errors.dosage.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone" className="text-lg font-semibold">
                Time Zone
              </Label>
              <Select 
                onValueChange={(value) => setValue('timezone', value)}
                defaultValue="America/Los_Angeles"
              >
                <SelectTrigger className="touch-target text-xl p-4 border-2" data-testid="select-timezone">
                  <SelectValue placeholder="Select timezone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="America/Los_Angeles">Pacific Time (PST/PDT)</SelectItem>
                  <SelectItem value="America/Denver">Mountain Time (MST/MDT)</SelectItem>
                  <SelectItem value="America/Chicago">Central Time (CST/CDT)</SelectItem>
                  <SelectItem value="America/New_York">Eastern Time (EST/EDT)</SelectItem>
                  <SelectItem value="Pacific/Honolulu">Hawaii Time (HST)</SelectItem>
                  <SelectItem value="America/Anchorage">Alaska Time (AKST/AKDT)</SelectItem>
                </SelectContent>
              </Select>
              {errors.timezone && (
                <p className="text-destructive text-sm" data-testid="error-timezone">
                  {errors.timezone.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-lg font-semibold">Reminder Times</Label>
              <div className="space-y-3">
                {reminderTimes.map((time, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <Input
                      type="time"
                      value={time}
                      onChange={(e) => updateReminderTime(index, e.target.value)}
                      className="flex-1 touch-target text-xl p-4 border-2"
                      data-testid={`input-reminder-time-${index}`}
                    />
                    {reminderTimes.length > 1 && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="touch-target w-14 h-14 shrink-0"
                        onClick={() => removeReminderTime(index)}
                        data-testid={`button-remove-time-${index}`}
                      >
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              
              <Button
                type="button"
                variant="outline"
                className="w-full touch-target text-lg border-2 border-dashed border-primary text-primary hover:bg-primary hover:text-white"
                onClick={addReminderTime}
                data-testid="button-add-time"
              >
                <Plus className="w-5 h-5 mr-2" />
                Add Another Time
              </Button>
              
              {errors.reminderTimes && (
                <p className="text-destructive text-sm" data-testid="error-reminder-times">
                  {errors.reminderTimes.message}
                </p>
              )}
            </div>

            <div className="space-y-4 pt-4">
              <Button
                type="submit"
                className="w-full touch-target text-xl py-5"
                disabled={addMedicationMutation.isPending}
                data-testid="button-save-medication"
              >
                <Save className="w-5 h-5 mr-2" />
                {addMedicationMutation.isPending ? 'Saving...' : 'Save Medication'}
              </Button>
              
              <Button
                type="button"
                variant="secondary"
                className="w-full touch-target text-xl py-5"
                onClick={() => setLocation('/')}
                data-testid="button-cancel-add"
              >
                <X className="w-5 h-5 mr-2" />
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </main>
      
      <BottomNavigation />
    </>
  );
}
