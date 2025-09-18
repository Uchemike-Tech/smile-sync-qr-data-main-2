-- Update patients table to match new form structure
-- Add new fields for the updated form structure

-- Add new fields to patients table
ALTER TABLE patients 
ADD COLUMN full_name TEXT,
ADD COLUMN contact_order TEXT,
ADD COLUMN emergency_contact_name TEXT,
ADD COLUMN medical_information TEXT,
ADD COLUMN dental_technologist_name TEXT,
ADD COLUMN dental_technologist_position TEXT,
ADD COLUMN dental_technologist_contact TEXT,
ADD COLUMN hospital_clinic_name TEXT;

-- Update existing data to populate full_name from first_name and last_name
UPDATE patients 
SET full_name = CONCAT(first_name, ' ', last_name)
WHERE first_name IS NOT NULL AND last_name IS NOT NULL;

-- Create a function to automatically update full_name when first_name or last_name changes
CREATE OR REPLACE FUNCTION update_full_name()
RETURNS TRIGGER AS $$
BEGIN
    NEW.full_name = CONCAT(COALESCE(NEW.first_name, ''), ' ', COALESCE(NEW.last_name, ''));
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update full_name
CREATE TRIGGER update_full_name_trigger
    BEFORE INSERT OR UPDATE ON patients
    FOR EACH ROW
    EXECUTE FUNCTION update_full_name();