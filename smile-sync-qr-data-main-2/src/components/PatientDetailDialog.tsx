import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PatientData } from "@/types/patient";
import { User, Phone, Mail, MapPin, Calendar, Heart, AlertTriangle, Shield, Building, UserCheck, Contact } from "lucide-react";

interface PatientDetailDialogProps {
  patient: PatientData | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PatientDetailDialog = ({ patient, open, onOpenChange }: PatientDetailDialogProps) => {
  if (!patient) return null;

  const formatDate = (dateString: string) => {
    if (!dateString) return "Not provided";
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const InfoItem = ({ icon: Icon, label, value }: { icon: any, label: string, value?: string }) => (
    <div className="flex items-start gap-3 py-2">
      <Icon className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="text-sm text-foreground break-words">{value || "Not provided"}</p>
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="pb-4">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <User className="h-5 w-5 text-primary" />
            Patient Details - {patient.firstName} {patient.lastName}
          </DialogTitle>
          <DialogDescription>
            Complete patient information including medical history, emergency contacts, and identification photo
          </DialogDescription>
          <div className="flex gap-2 pt-2">
            <Badge variant="outline">ID: {patient.id}</Badge>
            <Badge variant="secondary">
              Created: {formatDate(patient.createdAt)}
            </Badge>
            {patient.lastVisit && (
              <Badge variant="outline">
                Last Visit: {formatDate(patient.lastVisit)}
              </Badge>
            )}
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Passport Image */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Passport Photo</CardTitle>
              </CardHeader>
              <CardContent>
                {patient.passportImageUrl ? (
                  <div className="space-y-3">
                    <img
                      src={patient.passportImageUrl}
                      alt={`${patient.firstName} ${patient.lastName}`}
                      className="w-full max-w-[200px] mx-auto rounded-lg border shadow-sm object-cover aspect-[3/4]"
                    />
                    <p className="text-xs text-muted-foreground text-center">
                      Patient identification photo
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                    <User className="h-12 w-12 mb-2" />
                    <p className="text-sm">No photo available</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Patient Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Contact className="h-4 w-4" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                <InfoItem icon={User} label="Full Name" value={`${patient.firstName} ${patient.lastName}`} />
                <InfoItem icon={Phone} label="Phone Number" value={patient.phone} />
                <InfoItem icon={Mail} label="Email Address" value={patient.email} />
                <InfoItem icon={Calendar} label="Date of Birth" value={formatDate(patient.dateOfBirth)} />
                <InfoItem icon={User} label="Gender" value={patient.gender} />
                <InfoItem icon={MapPin} label="Address" value={patient.address} />
                <InfoItem icon={User} label="Contact Order" value={patient.contactOrder} />
              </CardContent>
            </Card>

            {/* Emergency Contact */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Emergency Contact
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                <InfoItem icon={User} label="Contact Name" value={patient.emergencyContactName} />
                <InfoItem icon={User} label="Relationship" value={patient.emergencyContact} />
                <InfoItem icon={Phone} label="Emergency Phone" value={patient.emergencyPhone} />
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Medical Information */}
        <Card className="mt-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Heart className="h-4 w-4" />
              Medical Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <InfoItem icon={Heart} label="Medical Information" value={patient.medicalInformation} />
                <InfoItem icon={AlertTriangle} label="Medical History" value={patient.medicalHistory} />
              </div>
              <div className="space-y-1">
                <InfoItem icon={AlertTriangle} label="Allergies" value={patient.allergies} />
                <InfoItem icon={Shield} label="Insurance" value={patient.insurance} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Dental Technologist Information */}
        <Card className="mt-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <UserCheck className="h-4 w-4" />
              Dental Technologist Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <InfoItem icon={UserCheck} label="Technologist Name" value={patient.dentalTechnologistName} />
                <InfoItem icon={User} label="Position" value={patient.dentalTechnologistPosition} />
              </div>
              <div className="space-y-1">
                <InfoItem icon={Phone} label="Contact" value={patient.dentalTechnologistContact} />
                <InfoItem icon={Building} label="Hospital/Clinic" value={patient.hospitalClinicName} />
              </div>
            </div>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
};

export default PatientDetailDialog;