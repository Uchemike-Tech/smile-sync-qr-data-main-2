
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Download, Upload, Trash2, Search, User, Loader2, Eye } from "lucide-react";
import { PatientData } from "@/types/patient";
import { getAllPatients, deletePatientData, exportToExcel, importFromExcel } from "@/utils/dataManager";
import EditPatientDialog from "@/components/EditPatientDialog";
import PatientDetailDialog from "@/components/PatientDetailDialog";
import { useIsMobile } from "@/hooks/use-mobile";
import { ResponsiveContainer } from "@/components/ui/responsive-container";

const PatientDashboard = () => {
  const [patients, setPatients] = useState<PatientData[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<PatientData[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientData | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    const filtered = patients.filter(patient =>
      patient.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.phone.includes(searchTerm) ||
      patient.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredPatients(filtered);
  }, [patients, searchTerm]);

  const loadPatients = async () => {
    try {
      setLoading(true);
      const allPatients = await getAllPatients();
      setPatients(allPatients);
    } catch (error) {
      console.error("Error loading patients:", error);
      toast({
        title: "Error",
        description: "Failed to load patient data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePatient = async (patientId: string, patientName: string) => {
    try {
      await deletePatientData(patientId);
      await loadPatients();
      toast({
        title: "Success!",
        description: `${patientName} has been removed from the database`,
      });
    } catch (error) {
      console.error("Error deleting patient:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete patient",
        variant: "destructive"
      });
    }
  };

  const handleExportData = async () => {
    try {
      if (patients.length === 0) {
        toast({
          title: "No Data",
          description: "No patient data available to export",
          variant: "destructive"
        });
        return;
      }
      
      await exportToExcel(patients);
      toast({
        title: "Export Successful!",
        description: `${patients.length} patient records exported to Excel`,
      });
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Export Failed",
        description: "Failed to export patient data to Excel",
        variant: "destructive"
      });
    }
  };

  const handleImportData = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);
      const importedPatients = await importFromExcel(file);
      await loadPatients();
      toast({
        title: "Import Successful!",
        description: `${importedPatients.length} patient records imported from Excel`,
      });
    } catch (error) {
      console.error("Import error:", error);
      toast({
        title: "Import Failed",
        description: error instanceof Error ? error.message : "Failed to import patient data from Excel",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
    
    // Reset the input
    event.target.value = '';
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "Not provided";
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <ResponsiveContainer className="space-y-4 md:space-y-6">
      <Card className="overflow-hidden">
        <CardHeader className="py-3 md:py-4">
          <CardTitle className="flex items-center space-x-2 text-lg md:text-xl">
            <User className="h-4 w-4 md:h-5 md:w-5 text-blue-600" />
            <span>Patient Database</span>
            <Badge variant="outline" className="ml-2 text-xs">
              {patients.length} {patients.length === 1 ? "patient" : "patients"}
            </Badge>
          </CardTitle>
          <CardDescription>
            Manage patient records, export/import data (Connected to Supabase)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className={`flex ${isMobile ? 'flex-col' : 'flex-row'} gap-3 mb-4 md:mb-6`}>
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search patients..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className={`flex gap-2 ${isMobile ? 'w-full' : ''}`}>
              <Button onClick={handleExportData} variant="outline" size={isMobile ? "sm" : "default"} className={isMobile ? "flex-1" : ""}>
                <Download className="h-4 w-4 mr-2" />
                {isMobile ? "Export" : "Export Excel"}
              </Button>
              
              <div className={`relative ${isMobile ? "flex-1" : ""}`}>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleImportData}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={loading}
                />
                <Button variant="outline" disabled={loading} size={isMobile ? "sm" : "default"} className="w-full">
                  <Upload className="h-4 w-4 mr-2" />
                  {isMobile ? "Import" : "Import Excel"}
                </Button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8 flex flex-col items-center">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-2" />
              <p>Loading patient data...</p>
            </div>
          ) : filteredPatients.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {searchTerm ? (
                <p>No patients found matching "{searchTerm}"</p>
              ) : (
                <p>No patient records found. Add your first patient to get started.</p>
              )}
            </div>
          ) : (
            <div className="grid gap-3 md:gap-4">
              {filteredPatients.map((patient) => (
                <Card 
                  key={patient.id} 
                  className="border-l-4 border-l-blue-500"
                >
                  <CardContent className={`${isMobile ? 'p-3' : 'pt-4'}`}>
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 md:gap-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base md:text-lg font-semibold text-blue-800">
                            {patient.firstName} {patient.lastName}
                          </h3>
                          {!isMobile && patient.id && (
                            <Badge variant="outline" className="text-xs">ID: {patient.id.substring(0, 8)}</Badge>
                          )}
                        </div>
                        
                        <div className={`grid ${isMobile ? 'grid-cols-1 gap-1' : 'md:grid-cols-2 lg:grid-cols-3 gap-2'} text-xs md:text-sm text-gray-600`}>
                          <p><span className="font-medium">Phone:</span> {patient.phone}</p>
                          {!isMobile && <p><span className="font-medium">Email:</span> {patient.email || "Not provided"}</p>}
                          <p><span className="font-medium">DOB:</span> {formatDate(patient.dateOfBirth)}</p>
                          {!isMobile && <p><span className="font-medium">Gender:</span> {patient.gender || "Not provided"}</p>}
                          <p><span className="font-medium">Last Visit:</span> {formatDate(patient.lastVisit)}</p>
                          {!isMobile && <p><span className="font-medium">Created:</span> {formatDate(patient.createdAt)}</p>}
                        </div>

                        {(patient.allergies || patient.medicalHistory) && !isMobile && (
                          <div className="mt-2 p-2 md:p-3 bg-yellow-50 rounded-lg border border-yellow-200 text-xs md:text-sm">
                            {patient.allergies && (
                              <p><span className="font-medium text-red-600">Allergies:</span> {patient.allergies}</p>
                            )}
                            {patient.medicalHistory && (
                              <p><span className="font-medium text-blue-600">Medical History:</span> {patient.medicalHistory}</p>
                            )}
                          </div>
                        )}
                      </div>

                      <div className={`flex ${isMobile ? 'justify-end space-x-2' : 'lg:flex-col gap-2'}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedPatient(patient);
                            setDetailDialogOpen(true);
                          }}
                          className="h-8 px-2 md:px-3"
                        >
                          <Eye className="h-4 w-4" />
                          {!isMobile && <span className="ml-2">View Details</span>}
                        </Button>
                        
                        <EditPatientDialog 
                          patient={patient} 
                          onPatientUpdated={loadPatients}
                        />
                        
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="text-red-600 hover:text-red-700 h-8 px-2 md:px-3"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Trash2 className="h-4 w-4" />
                              {!isMobile && <span className="ml-2">Delete</span>}
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Patient Record</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete {patient.firstName} {patient.lastName}'s record? 
                                This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => handleDeletePatient(patient.id, `${patient.firstName} ${patient.lastName}`)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <PatientDetailDialog
        patient={selectedPatient}
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
      />
    </ResponsiveContainer>
  );
};

export default PatientDashboard;
