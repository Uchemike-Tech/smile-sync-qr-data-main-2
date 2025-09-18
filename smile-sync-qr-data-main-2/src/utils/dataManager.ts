import * as XLSX from 'xlsx';
import QRCode from 'qrcode';
import { PatientData } from '@/types/patient';
import { encodeQRData } from './qrUtils';
import { supabase } from '@/integrations/supabase/client';

const STORAGE_KEY = 'dental_patients';

// Supabase patient interface matching the database schema
interface SupabasePatient {
  id: string;
  first_name: string;
  last_name: string;
  full_name: string | null;
  date_of_birth: string | null;
  gender: string | null;
  contact_order: string | null;
  phone: string;
  email: string | null;
  address: string | null;
  passport_image_url: string | null;
  emergency_contact: string | null;
  emergency_contact_name: string | null;
  emergency_phone: string | null;
  medical_information: string | null;
  medical_history: string | null;
  allergies: string | null;
  insurance: string | null;
  dental_technologist_name: string | null;
  dental_technologist_position: string | null;
  dental_technologist_contact: string | null;
  hospital_clinic_name: string | null;
  created_at: string;
  updated_at: string;
  last_visit: string | null;
}

// Helper function to check if a string is a valid UUID
const isValidUUID = (id: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
};

// Helper function to generate a UUID from a legacy numeric ID
const generateUUIDFromLegacyId = (legacyId: string): string => {
  // Create a deterministic UUID based on the legacy ID
  // This ensures the same legacy ID always maps to the same UUID
  const paddedId = legacyId.padStart(32, '0');
  return [
    paddedId.substring(0, 8),
    paddedId.substring(8, 12),
    paddedId.substring(12, 16),
    paddedId.substring(16, 20),
    paddedId.substring(20, 32)
  ].join('-');
};

// Convert Supabase patient to PatientData format
const convertSupabaseToPatient = (sp: SupabasePatient): PatientData => ({
  id: sp.id,
  fullName: sp.full_name || `${sp.first_name || ''} ${sp.last_name || ''}`.trim() || "",
  firstName: sp.first_name,
  lastName: sp.last_name,
  dateOfBirth: sp.date_of_birth || "",
  gender: sp.gender || "",
  contactOrder: sp.contact_order || "",
  phone: sp.phone,
  email: sp.email || "",
  address: sp.address || "",
  passportImageUrl: sp.passport_image_url || "",
  emergencyContact: sp.emergency_contact || "",
  emergencyContactName: sp.emergency_contact_name || "",
  emergencyPhone: sp.emergency_phone || "",
  medicalInformation: sp.medical_information || "",
  medicalHistory: sp.medical_history || "",
  allergies: sp.allergies || "",
  insurance: sp.insurance || "",
  dentalTechnologistName: sp.dental_technologist_name || "",
  dentalTechnologistPosition: sp.dental_technologist_position || "",
  dentalTechnologistContact: sp.dental_technologist_contact || "",
  hospitalClinicName: sp.hospital_clinic_name || "",
  createdAt: sp.created_at,
  lastVisit: sp.last_visit || sp.created_at
});

// Convert PatientData to Supabase format
const convertPatientToSupabase = (patient: PatientData) => {
  // Generate a proper UUID if the current ID is not UUID format
  let supabaseId = patient.id;
  if (!isValidUUID(patient.id)) {
    supabaseId = generateUUIDFromLegacyId(patient.id);
    console.log(`Converting legacy ID ${patient.id} to UUID ${supabaseId}`);
  }

  return {
    id: supabaseId,
    full_name: patient.fullName || `${patient.firstName} ${patient.lastName}`.trim() || null,
    first_name: patient.firstName,
    last_name: patient.lastName,
    date_of_birth: patient.dateOfBirth || null,
    gender: patient.gender || null,
    contact_order: patient.contactOrder || null,
    phone: patient.phone,
    email: patient.email || null,
    address: patient.address || null,
    passport_image_url: patient.passportImageUrl || null,
    emergency_contact: patient.emergencyContact || null,
    emergency_contact_name: patient.emergencyContactName || null,
    emergency_phone: patient.emergencyPhone || null,
    medical_information: patient.medicalInformation || null,
    medical_history: patient.medicalHistory || null,
    allergies: patient.allergies || null,
    insurance: patient.insurance || null,
    dental_technologist_name: patient.dentalTechnologistName || null,
    dental_technologist_position: patient.dentalTechnologistPosition || null,
    dental_technologist_contact: patient.dentalTechnologistContact || null,
    hospital_clinic_name: patient.hospitalClinicName || null,
    last_visit: patient.lastVisit || null
  };
};

export const savePatientData = async (patient: PatientData): Promise<void> => {
  try {
    console.log("Saving patient data:", patient);
    
    // Convert to Supabase format (this will handle UUID conversion if needed)
    const supabaseData = convertPatientToSupabase(patient);
    console.log("Converted to Supabase format:", supabaseData);
    
    // Check if patient already exists by phone number (since legacy IDs might not be UUID)
    const { data: existingPatients, error: searchError } = await supabase
      .from('patients')
      .select('*')
      .eq('phone', patient.phone)
      .eq('first_name', patient.firstName)
      .eq('last_name', patient.lastName);

    if (searchError) {
      console.error("Error searching for existing patient:", searchError);
    }

    if (existingPatients && existingPatients.length > 0) {
      console.log("Patient already exists, updating instead of inserting");
      const { error: updateError } = await supabase
        .from('patients')
        .update(supabaseData)
        .eq('id', existingPatients[0].id);

      if (updateError) {
        console.error("Supabase update error:", updateError);
        throw new Error(`Failed to update in database: ${updateError.message}`);
      }
    } else {
      // Insert new patient
      const { error } = await supabase
        .from('patients')
        .insert(supabaseData);

      if (error) {
        console.error("Supabase save error:", error);
        throw new Error(`Failed to save to database: ${error.message}`);
      }
    }

    // Also save to local storage as backup (with original ID)
    const existingData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const updatedData = [...existingData, patient];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
    
    console.log("Patient data saved successfully to both Supabase and local storage");
  } catch (error) {
    console.error("Error saving patient data:", error);
    throw error;
  }
};

export const getAllPatients = async (): Promise<PatientData[]> => {
  try {
    console.log("Fetching all patients from Supabase");
    
    // Fetch from Supabase first
    const { data: supabasePatients, error } = await supabase
      .from('patients')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Supabase fetch error:", error);
      // Fallback to local storage if Supabase fails
      const localData = localStorage.getItem(STORAGE_KEY);
      return localData ? JSON.parse(localData) : [];
    }

    // Convert Supabase data to PatientData format
    const patients = supabasePatients?.map(convertSupabaseToPatient) || [];
    
    // Update local storage with Supabase data for offline access
    localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
    
    console.log(`Fetched ${patients.length} patients from Supabase`);
    return patients;
  } catch (error) {
    console.error("Error fetching patients:", error);
    // Fallback to local storage
    const localData = localStorage.getItem(STORAGE_KEY);
    return localData ? JSON.parse(localData) : [];
  }
};

export const getPatientById = async (id: string): Promise<PatientData | null> => {
  try {
    console.log("Fetching patient by ID:", id);
    
    // Convert legacy ID to UUID if necessary for Supabase lookup
    let searchId = id;
    if (!isValidUUID(id)) {
      searchId = generateUUIDFromLegacyId(id);
      console.log(`Converting legacy ID ${id} to UUID ${searchId} for search`);
    }
    
    // Try Supabase first
    const { data: supabasePatient, error } = await supabase
      .from('patients')
      .select('*')
      .eq('id', searchId)
      .maybeSingle();

    if (error) {
      console.error("Supabase fetch error:", error);
      // Fallback to local storage
      const patients = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return patients.find((patient: PatientData) => patient.id === id) || null;
    }

    return supabasePatient ? convertSupabaseToPatient(supabasePatient) : null;
  } catch (error) {
    console.error("Error fetching patient:", error);
    // Fallback to local storage
    const patients = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return patients.find((patient: PatientData) => patient.id === id) || null;
  }
};

export const updatePatientData = async (updatedPatient: PatientData): Promise<void> => {
  try {
    console.log("Updating patient data:", updatedPatient);
    
    // Convert to Supabase format
    const supabaseData = convertPatientToSupabase(updatedPatient);
    const { error } = await supabase
      .from('patients')
      .update(supabaseData)
      .eq('id', supabaseData.id);

    if (error) {
      console.error("Supabase update error:", error);
      throw new Error(`Failed to update in database: ${error.message}`);
    }

    // Update local storage
    const patients = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const index = patients.findIndex((p: PatientData) => p.id === updatedPatient.id);
    if (index !== -1) {
      patients[index] = updatedPatient;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
    }
    
    console.log("Patient data updated successfully");
  } catch (error) {
    console.error("Error updating patient:", error);
    throw error;
  }
};

export const deletePatientData = async (id: string): Promise<void> => {
  try {
    console.log("Deleting patient:", id);
    
    // Convert legacy ID to UUID if necessary
    let deleteId = id;
    if (!isValidUUID(id)) {
      deleteId = generateUUIDFromLegacyId(id);
    }
    
    // Delete from Supabase first
    const { error } = await supabase
      .from('patients')
      .delete()
      .eq('id', deleteId);

    if (error) {
      console.error("Supabase delete error:", error);
      throw new Error(`Failed to delete from database: ${error.message}`);
    }

    // Delete from local storage
    const patients = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const filteredPatients = patients.filter((p: PatientData) => p.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredPatients));
    
    console.log("Patient deleted successfully");
  } catch (error) {
    console.error("Error deleting patient:", error);
    throw error;
  }
};

export const exportToExcel = async (patients: PatientData[]): Promise<void> => {
  try {
    const worksheet = XLSX.utils.json_to_sheet(patients);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Patients');
    
    // Auto-size columns
    const colWidths = Object.keys(patients[0] || {}).map(key => ({
      wch: Math.max(key.length, 15)
    }));
    worksheet['!cols'] = colWidths;
    
    const fileName = `dental_patients_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  } catch (error) {
    throw new Error('Failed to export to Excel');
  }
};

export const importFromExcel = async (file: File): Promise<PatientData[]> => {
  try {
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data);
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];
    
    const patients: PatientData[] = jsonData.map((row, index) => ({
      id: row.id || `imported_${Date.now()}_${index}`,
      fullName: row.fullName || row.full_name || `${row.firstName || row.first_name || ''} ${row.lastName || row.last_name || ''}`.trim() || '',
      firstName: row.firstName || row.first_name || '',
      lastName: row.lastName || row.last_name || '',
      dateOfBirth: row.dateOfBirth || row.date_of_birth || '',
      gender: row.gender || '',
      contactOrder: row.contactOrder || row.contact_order || '',
      phone: row.phone || '',
      email: row.email || '',
      address: row.address || '',
      passportImageUrl: row.passportImageUrl || row.passport_image_url || '',
      emergencyContact: row.emergencyContact || row.emergency_contact || '',
      emergencyContactName: row.emergencyContactName || row.emergency_contact_name || '',
      emergencyPhone: row.emergencyPhone || row.emergency_phone || '',
      medicalInformation: row.medicalInformation || row.medical_information || '',
      medicalHistory: row.medicalHistory || row.medical_history || '',
      allergies: row.allergies || '',
      insurance: row.insurance || '',
      dentalTechnologistName: row.dentalTechnologistName || row.dental_technologist_name || '',
      dentalTechnologistPosition: row.dentalTechnologistPosition || row.dental_technologist_position || '',
      dentalTechnologistContact: row.dentalTechnologistContact || row.dental_technologist_contact || '',
      hospitalClinicName: row.hospitalClinicName || row.hospital_clinic_name || '',
      createdAt: row.createdAt || new Date().toISOString(),
      lastVisit: row.lastVisit || new Date().toISOString()
    }));
    
    // Save imported patients to Supabase
    for (const patient of patients) {
      try {
        await savePatientData(patient);
      } catch (error) {
        console.error(`Failed to save imported patient ${patient.firstName} ${patient.lastName}:`, error);
      }
    }
    
    return patients;
  } catch (error) {
    throw new Error('Failed to import from Excel');
  }
};

export const generateQRCode = async (patient: PatientData): Promise<string> => {
  try {
    console.log("Generating QR code for patient:", patient);
    
    // Use the utility function to ensure consistent encoding
    const qrData = encodeQRData(patient);
    console.log("QR data to encode:", qrData);
    
    const qrCodeDataURL = await QRCode.toDataURL(qrData, {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      quality: 0.92,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      width: 256
    });
    
    console.log("QR code generated successfully");
    return qrCodeDataURL;
  } catch (error) {
    console.error("Error generating QR code:", error);
    throw new Error('Failed to generate QR code');
  }
};
