export interface PatientData {
  id: string;
  // Personal Information
  fullName: string;
  firstName: string; // Keep for backward compatibility
  lastName: string;  // Keep for backward compatibility
  dateOfBirth: string;
  gender: string;
  contactOrder: string;
  phone: string;
  email: string;
  address: string;
  passportImageUrl?: string;
  // Medical & Emergency Details
  emergencyContact: string;
  emergencyContactName: string;
  emergencyPhone: string;
  medicalInformation: string;
  medicalHistory: string;
  allergies: string;
  insurance: string;
  // Dental Technologist Information  
  dentalTechnologistName: string;
  dentalTechnologistPosition: string;
  dentalTechnologistContact: string;
  hospitalClinicName: string;
  // System fields
  createdAt: string;
  lastVisit: string;
}

export interface QRPatientData extends PatientData {
  qrGenerated: boolean;
  qrGeneratedAt: string;
}