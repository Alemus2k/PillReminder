import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Plus, Edit, Trash2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import NavigationHeader from "@/components/navigation-header";
import BottomNavigation from "@/components/bottom-navigation";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { type Medication } from "@shared/schema";

export default function AllMedications() {
  const [, setLocation] = useLocation();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [medicationToDelete, setMedicationToDelete] = useState<Medication | null>(null);
  const { toast } = useToast();

  // Fetch all medications
  const { data: medications = [], isLoading } = useQuery({
    queryKey: ['/api/medications'],
  });

  // Delete medication mutation
  const deleteMedicationMutation = useMutation({
    mutationFn: (id: string) => apiRequest('DELETE', `/api/medications/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/medications'] });
      queryClient.invalidateQueries({ queryKey: ['/api/medication-logs/today'] });
      setDeleteDialogOpen(false);
      setMedicationToDelete(null);
      toast({
        title: "Medication deleted",
        description: "The medication has been removed from your schedule",
      });
    },
    onError: () => {
      toast({
        title: "Error deleting medication",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleDeleteClick = (medication: Medication) => {
    setMedicationToDelete(medication);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (medicationToDelete) {
      deleteMedicationMutation.mutate(medicationToDelete.id);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading medications...</div>
      </div>
    );
  }

  return (
    <>
      <NavigationHeader 
        title="All Medications" 
        showBackButton 
        onBackClick={() => setLocation('/')}
      />
      
      <main className="pb-24">
        <div className="p-6 space-y-6 fade-in">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-xxl">All Medications</h2>
            <Button
              onClick={() => setLocation('/add')}
              className="touch-target p-3"
              data-testid="button-add-medication"
            >
              <Plus className="w-6 h-6" />
            </Button>
          </div>
          
          {medications.length === 0 ? (
            <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 text-center">
              <div className="text-gray-500 text-lg">
                No medications added yet.
              </div>
              <div className="text-gray-400 mt-2">
                Tap the + button to add your first medication.
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {medications.map((medication: Medication) => (
                <div 
                  key={medication.id} 
                  className="bg-white border-2 border-gray-200 rounded-2xl p-6 card-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-bold text-xl" data-testid={`text-medication-name-${medication.id}`}>
                        {medication.name}
                      </h3>
                      <p className="text-gray-600 mb-2" data-testid={`text-medication-dosage-${medication.id}`}>
                        {medication.dosage}
                      </p>
                      <div className="space-y-1">
                        <div className="text-sm font-medium text-gray-700">Daily Times:</div>
                        <div className="flex flex-wrap gap-2">
                          {medication.reminderTimes.map((time, index) => (
                            <div 
                              key={index}
                              className="inline-block bg-gray-100 px-3 py-1 rounded-lg text-sm"
                              data-testid={`text-reminder-time-${medication.id}-${index}`}
                            >
                              {new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
                                hour: 'numeric',
                                minute: '2-digit',
                                hour12: true
                              })}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col space-y-2 ml-4">
                      <Button
                        variant="secondary"
                        size="icon"
                        className="touch-target"
                        data-testid={`button-edit-${medication.id}`}
                      >
                        <Edit className="w-5 h-5" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="icon"
                        className="touch-target"
                        onClick={() => handleDeleteClick(medication)}
                        data-testid={`button-delete-${medication.id}`}
                      >
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      
      <BottomNavigation />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="mx-4">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl" data-testid="text-delete-dialog-title">
              Delete Medication?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-lg" data-testid="text-delete-dialog-description">
              Are you sure you want to delete "{medicationToDelete?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex space-x-4">
            <AlertDialogCancel 
              className="flex-1 touch-target text-lg"
              data-testid="button-cancel-delete"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="flex-1 touch-target text-lg bg-destructive hover:bg-destructive-dark"
              disabled={deleteMedicationMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteMedicationMutation.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
