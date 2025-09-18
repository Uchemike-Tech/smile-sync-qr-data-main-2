
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { PatientData } from "@/types/patient";
import { savePatientData } from "@/utils/dataManager";
import { useIsMobile } from "@/hooks/use-mobile";
import { ResponsiveContainer } from "@/components/ui/responsive-container";
import PassportUpload from "@/components/PassportUpload";

const PatientForm = () => {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [formData, setFormData] = useState<PatientData>({
    id: "",
    fullName: "",
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    gender: "",
    contactOrder: "",
    phone: "",
    email: "",
    address: "",
    passportImageUrl: "",
    emergencyContact: "",
    emergencyContactName: "",
    emergencyPhone: "",
    medicalInformation: "",
    medicalHistory: "",
    allergies: "",
    insurance: "",
    dentalTechnologistName: "",
    dentalTechnologistPosition: "",
    dentalTechnologistContact: "",
    hospitalClinicName: "",
    createdAt: "",
    lastVisit: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field: keyof PatientData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.fullName || !formData.phone) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields (Full Name and Phone)",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const timestamp = new Date().toISOString();
      const patientData: PatientData = {
        ...formData,
        id: crypto.randomUUID(),
        createdAt: timestamp,
        lastVisit: timestamp
      };

      // Save patient data (now handles Supabase automatically)
      await savePatientData(patientData);
      
      toast({
        title: "Success!",
        description: "Patient data has been saved to the database successfully.",
      });
      
      // Reset form
      setFormData({
        id: "",
        fullName: "",
        firstName: "",
        lastName: "",
        dateOfBirth: "",
        gender: "",
        contactOrder: "",
        phone: "",
        email: "",
        address: "",
        passportImageUrl: "",
        emergencyContact: "",
        emergencyContactName: "",
        emergencyPhone: "",
        medicalInformation: "",
        medicalHistory: "",
        allergies: "",
        insurance: "",
        dentalTechnologistName: "",
        dentalTechnologistPosition: "",
        dentalTechnologistContact: "",
        hospitalClinicName: "",
        createdAt: "",
        lastVisit: ""
      });
    } catch (error) {
      console.error("Error saving patient data:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save patient data. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
      <ResponsiveContainer className="grid grid-cols-1 gap-4 md:gap-6 px-0">
        {/* Patient Personal Information */}
        <Card className="p-3 md:p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-3 md:mb-4">Patient Personal Information</h3>
          <div className="space-y-3 md:space-y-4">
            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="fullName" className="text-sm md:text-base">Full Name *</Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => {
                  handleInputChange("fullName", e.target.value);
                  // Auto-populate firstName and lastName for backward compatibility
                  const names = e.target.value.split(' ');
                  handleInputChange("firstName", names[0] || '');
                  handleInputChange("lastName", names.slice(1).join(' ') || '');
                }}
                required
                className="h-10"
              />
            </div>
            
            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="dateOfBirth" className="text-sm md:text-base">Date of Birth</Label>
              <Input
                id="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => handleInputChange("dateOfBirth", e.target.value)}
                className="h-10"
              />
            </div>
            
            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="gender" className="text-sm md:text-base">Gender</Label>
              <Select value={formData.gender} onValueChange={(value) => handleInputChange("gender", value)}>
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                  <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="contactOrder" className="text-sm md:text-base">Contact Order</Label>
              <Input
                id="contactOrder"
                value={formData.contactOrder}
                onChange={(e) => handleInputChange("contactOrder", e.target.value)}
                placeholder="Preferred contact method order"
                className="h-10"
              />
            </div>
            
            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="phone" className="text-sm md:text-base">Phone Number *</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                required
                className="h-10"
              />
            </div>
            
            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="email" className="text-sm md:text-base">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                className="h-10"
              />
            </div>
            
            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="address" className="text-sm md:text-base">Address</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => handleInputChange("address", e.target.value)}
                rows={isMobile ? 2 : 3}
                className="min-h-[80px] resize-none"
              />
            </div>

            <div className="space-y-1.5 md:space-y-2">
              <PassportUpload
                patientId={formData.id}
                currentImageUrl={formData.passportImageUrl}
                onImageUploaded={(imageUrl) => handleInputChange("passportImageUrl", imageUrl)}
                disabled={isSubmitting}
              />
            </div>
          </div>
        </Card>

        {/* Medical & Emergency Details */}
        <Card className="p-3 md:p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-3 md:mb-4">Medical & Emergency Details</h3>
          <div className="space-y-3 md:space-y-4">
            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="emergencyContact" className="text-sm md:text-base">Emergency Contact</Label>
              <Input
                id="emergencyContact"
                value={formData.emergencyContact}
                onChange={(e) => handleInputChange("emergencyContact", e.target.value)}
                placeholder="Relationship to patient"
                className="h-10"
              />
            </div>

            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="emergencyContactName" className="text-sm md:text-base">Emergency Contact Name</Label>
              <Input
                id="emergencyContactName"
                value={formData.emergencyContactName}
                onChange={(e) => handleInputChange("emergencyContactName", e.target.value)}
                className="h-10"
              />
            </div>
            
            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="emergencyPhone" className="text-sm md:text-base">Emergency Contact Phone</Label>
              <Input
                id="emergencyPhone"
                type="tel"
                value={formData.emergencyPhone}
                onChange={(e) => handleInputChange("emergencyPhone", e.target.value)}
                className="h-10"
              />
            </div>

            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="medicalInformation" className="text-sm md:text-base">Medical Information</Label>
              <Textarea
                id="medicalInformation"
                value={formData.medicalInformation}
                onChange={(e) => handleInputChange("medicalInformation", e.target.value)}
                rows={isMobile ? 2 : 3}
                placeholder="Current medical information, conditions..."
                className="min-h-[80px] resize-none"
              />
            </div>
            
            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="medicalHistory" className="text-sm md:text-base">Medical History</Label>
              <Textarea
                id="medicalHistory"
                value={formData.medicalHistory}
                onChange={(e) => handleInputChange("medicalHistory", e.target.value)}
                rows={isMobile ? 2 : 3}
                placeholder="Previous dental work, medical conditions, medications..."
                className="min-h-[80px] resize-none"
              />
            </div>
            
            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="allergies" className="text-sm md:text-base">Allergies</Label>
              <Textarea
                id="allergies"
                value={formData.allergies}
                onChange={(e) => handleInputChange("allergies", e.target.value)}
                rows={isMobile ? 2 : 2}
                placeholder="Known allergies or reactions..."
                className="min-h-[60px] resize-none"
              />
            </div>
            
            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="insurance" className="text-sm md:text-base">Insurance Information</Label>
              <Input
                id="insurance"
                value={formData.insurance}
                onChange={(e) => handleInputChange("insurance", e.target.value)}
                placeholder="Insurance provider and policy number"
                className="h-10"
              />
            </div>
          </div>
        </Card>

        {/* Dental Technologist Information */}
        <Card className="p-3 md:p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-3 md:mb-4">Dental Technologist Information</h3>
          <div className="space-y-3 md:space-y-4">
            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="dentalTechnologistName" className="text-sm md:text-base">Full Name</Label>
              <Input
                id="dentalTechnologistName"
                value={formData.dentalTechnologistName}
                onChange={(e) => handleInputChange("dentalTechnologistName", e.target.value)}
                className="h-10"
              />
            </div>

            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="dentalTechnologistPosition" className="text-sm md:text-base">Position</Label>
              <Input
                id="dentalTechnologistPosition"
                value={formData.dentalTechnologistPosition}
                onChange={(e) => handleInputChange("dentalTechnologistPosition", e.target.value)}
                placeholder="e.g., Senior Dental Technologist"
                className="h-10"
              />
            </div>

            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="dentalTechnologistContact" className="text-sm md:text-base">DT Contact</Label>
              <Input
                id="dentalTechnologistContact"
                value={formData.dentalTechnologistContact}
                onChange={(e) => handleInputChange("dentalTechnologistContact", e.target.value)}
                placeholder="Phone number or email"
                className="h-10"
              />
            </div>

            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="hospitalClinicName" className="text-sm md:text-base">Hospital/Clinic Name</Label>
              <Input
                id="hospitalClinicName"
                value={formData.hospitalClinicName}
                onChange={(e) => handleInputChange("hospitalClinicName", e.target.value)}
                className="h-10"
              />
            </div>
          </div>
        </Card>
      </ResponsiveContainer>

      <div className="flex justify-end space-x-3 md:space-x-4 pt-4 md:pt-6 border-t">
        <Button 
          type="button" 
          variant="outline"
          disabled={isSubmitting}
          onClick={() => setFormData({
            id: "",
            fullName: "",
            firstName: "",
            lastName: "",
            dateOfBirth: "",
            gender: "",
            contactOrder: "",
            phone: "",
            email: "",
            address: "",
            passportImageUrl: "",
            emergencyContact: "",
            emergencyContactName: "",
            emergencyPhone: "",
            medicalInformation: "",
            medicalHistory: "",
            allergies: "",
            insurance: "",
            dentalTechnologistName: "",
            dentalTechnologistPosition: "",
            dentalTechnologistContact: "",
            hospitalClinicName: "",
            createdAt: "",
            lastVisit: ""
          })}
          size={isMobile ? "sm" : "default"}
          className="h-10 md:h-11 border-emerald-200 text-emerald-700 hover:bg-emerald-50 font-semibold"
        >
          Clear Form
        </Button>
        <Button 
          type="submit" 
          className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg h-10 md:h-11 font-semibold"
          disabled={isSubmitting}
          size={isMobile ? "sm" : "default"}
        >
          {isSubmitting ? "Saving..." : "Save Patient Data"}
        </Button>
      </div>
    </form>
  );
};

export default PatientForm;
