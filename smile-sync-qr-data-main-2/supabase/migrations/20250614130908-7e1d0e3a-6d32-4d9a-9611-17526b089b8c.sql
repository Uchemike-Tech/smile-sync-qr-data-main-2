
-- First, let's create a function to generate the custom patient ID format
CREATE OR REPLACE FUNCTION generate_patient_id()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
    new_id TEXT;
    counter INTEGER;
BEGIN
    -- Get the next sequential number
    SELECT COALESCE(MAX(CAST(SUBSTRING(id FROM 4) AS INTEGER)), 0) + 1
    INTO counter
    FROM patients
    WHERE id ~ '^PA-[0-9]{4}$';
    
    -- Format as PA-XXXX (4 digits with leading zeros)
    new_id := 'PA-' || LPAD(counter::TEXT, 4, '0');
    
    RETURN new_id;
END;
$$;

-- Update the patients table to use TEXT for ID instead of UUID
ALTER TABLE patients ALTER COLUMN id SET DATA TYPE TEXT;

-- Update the default value to use our custom function
ALTER TABLE patients ALTER COLUMN id SET DEFAULT generate_patient_id();

-- Update existing patients to have the new ID format (if any exist)
-- Using a different approach without window functions
DO $$
DECLARE
    patient_record RECORD;
    new_counter INTEGER := 1;
BEGIN
    FOR patient_record IN 
        SELECT * FROM patients 
        WHERE id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        ORDER BY created_at
    LOOP
        UPDATE patients 
        SET id = 'PA-' || LPAD(new_counter::TEXT, 4, '0')
        WHERE id = patient_record.id;
        
        new_counter := new_counter + 1;
    END LOOP;
END $$;
