
import { PatientData } from '@/types/patient';
import { getPatientById } from './dataManager';

export const encodeQRData = (patient: PatientData): string => {
  // Use minimal essential data for optimal scanning while ensuring cross-device compatibility
  const minimalData = {
    id: patient.id,
    fn: patient.firstName,
    ln: patient.lastName,
    ph: patient.phone,
    em: patient.email || '',
    dob: patient.dateOfBirth || '',
    gen: patient.gender || '',
    med: patient.medicalInformation || '',
    all: patient.allergies || '',
    emer: patient.emergencyContactName || '',
    emerPh: patient.emergencyPhone || ''
  };
  
  return JSON.stringify({
    type: 'patient',
    data: minimalData
  });
};

export const decodeQRData = async (qrString: string): Promise<PatientData> => {
  try {
    console.log("Attempting to decode QR data:", qrString);
    
    // Check if it's a compact barcode format (pipe-separated) - legacy support
    if (qrString.includes('|') && !qrString.includes('{') && !qrString.includes('"')) {
      console.log("Detected legacy compact barcode format:", qrString);
      
      const parts = qrString.split('|');
      if (parts.length >= 4) {
        const [id, firstName, lastName, phone] = parts;
        
        // Try to get full patient data from database first
        const patient = await getPatientById(id.trim());
        if (patient) {
          console.log("Successfully retrieved patient from legacy compact barcode:", patient);
          return patient;
        }
        
        // If not found in database, create minimal patient object
        const minimalPatient: PatientData = {
          id: id.trim(),
          fullName: `${firstName} ${lastName}`,
          firstName: firstName,
          lastName: lastName,
          phone: phone,
          email: '',
          dateOfBirth: '',
          gender: '',
          contactOrder: '',
          address: '',
          passportImageUrl: '',
          emergencyContact: '',
          emergencyContactName: '',
          emergencyPhone: '',
          medicalInformation: '',
          medicalHistory: '',
          allergies: '',
          insurance: '',
          dentalTechnologistName: '',
          dentalTechnologistPosition: '',
          dentalTechnologistContact: '',
          hospitalClinicName: '',
          createdAt: new Date().toISOString(),
          lastVisit: new Date().toISOString()
        };
        
        console.log("Created minimal patient from legacy compact barcode:", minimalPatient);
        return minimalPatient;
      }
    }
    
    // Check if it's just a patient ID (ultra-compact mode - new format)
    if (qrString.length < 50 && !qrString.includes('{') && !qrString.includes('"') && !qrString.includes('|')) {
      console.log("Detected ultra-compact barcode (patient ID only):", qrString);
      
      const patient = await getPatientById(qrString.trim());
      if (!patient) {
        throw new Error(`Patient not found with ID: ${qrString}`);
      }
      
      console.log("Successfully retrieved patient from ultra-compact barcode:", patient);
      return patient;
    }
    
    // Handle JSON data
    const parsed = JSON.parse(qrString);
    console.log("Parsed QR data:", parsed);
    
    let patientData: any;
    
    // Handle different formats
    if (parsed.type === 'patient' && parsed.data) {
      // Handle both full and minimal patient data formats
      const data = parsed.data;
      if (data.fn && data.ln) {
        // Minimal format - expand abbreviated fields
        patientData = {
          id: data.id,
          firstName: data.fn,
          lastName: data.ln,
          phone: data.ph,
          email: data.em || '',
          dateOfBirth: data.dob || '',
          gender: data.gen || '',
          medicalInformation: data.med || '',
          allergies: data.all || '',
          emergencyContactName: data.emer || '',
          emergencyPhone: data.emerPh || ''
        };
        console.log("Using minimal patient format");
      } else {
        // Full format
        patientData = data;
        console.log("Using full patient format");
      }
    } else if (parsed.type === 'patient' && parsed.id) {
      // Legacy simple format (ID only)
      patientData = parsed;
      console.log("Using legacy simple patient format");
    } else if (parsed.type === 'dental_patient' && parsed.data) {
      // Legacy format with wrapper
      patientData = parsed.data;
      console.log("Using legacy format with wrapper");
    } else if (parsed.firstName || parsed.lastName) {
      // Direct patient data
      patientData = parsed;
      console.log("Using direct patient data format");
    } else {
      throw new Error('Invalid QR code format - no patient data found');
    }
    
    // Ensure all required fields exist with proper mapping from minimal data
    const patient: PatientData = {
      id: patientData.id || '',
      fullName: patientData.fullName || `${patientData.firstName || ''} ${patientData.lastName || ''}`.trim() || '',
      firstName: patientData.firstName || '',
      lastName: patientData.lastName || '',
      dateOfBirth: patientData.dateOfBirth || '',
      gender: patientData.gender || '',
      contactOrder: patientData.contactOrder || '',
      phone: patientData.phone || '',
      email: patientData.email || '',
      address: patientData.address || '',
      emergencyContact: patientData.emergencyContact || patientData.emergencyContactName || '',
      emergencyContactName: patientData.emergencyContactName || patientData.emergencyContact || '',
      emergencyPhone: patientData.emergencyPhone || '',
      medicalInformation: patientData.medicalInformation || '',
      medicalHistory: patientData.medicalHistory || '',
      allergies: patientData.allergies || '',
      insurance: patientData.insurance || '',
      dentalTechnologistName: patientData.dentalTechnologistName || '',
      dentalTechnologistPosition: patientData.dentalTechnologistPosition || '',
      dentalTechnologistContact: patientData.dentalTechnologistContact || '',
      hospitalClinicName: patientData.hospitalClinicName || '',
      createdAt: patientData.createdAt || new Date().toISOString(),
      lastVisit: patientData.lastVisit || new Date().toISOString()
    };
    
    console.log("Successfully decoded patient:", patient);
    return patient;
  } catch (error) {
    console.error("Error decoding QR data:", error);
    console.log("Raw QR string that failed:", qrString);
    throw new Error('Failed to decode QR data: Invalid format or patient not found');
  }
};

export const validatePatientData = (patient: Partial<PatientData>): boolean => {
  return !!(patient.firstName && patient.lastName && patient.phone);
};

export const getPatientDataCompleteness = (patient: PatientData): { 
  completeness: number; 
  missingFields: string[];
  criticalFieldsPresent: boolean;
} => {
  const allFields = [
    'id', 'firstName', 'lastName', 'dateOfBirth', 'gender', 
    'phone', 'email', 'address', 'emergencyContact', 'emergencyPhone',
    'medicalHistory', 'allergies', 'insurance'
  ];
  
  const criticalFields = ['firstName', 'lastName', 'phone'];
  const missingFields: string[] = [];
  let presentFields = 0;
  
  allFields.forEach(field => {
    const value = patient[field as keyof PatientData];
    if (value && value.toString().trim()) {
      presentFields++;
    } else {
      missingFields.push(field);
    }
  });
  
  const criticalFieldsPresent = criticalFields.every(field => {
    const value = patient[field as keyof PatientData];
    return value && value.toString().trim();
  });
  
  return {
    completeness: Math.round((presentFields / allFields.length) * 100),
    missingFields,
    criticalFieldsPresent
  };
};
