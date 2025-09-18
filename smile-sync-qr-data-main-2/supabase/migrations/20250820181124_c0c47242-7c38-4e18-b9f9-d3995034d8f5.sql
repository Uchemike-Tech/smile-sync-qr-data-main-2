-- Fix search path security warning for the update_full_name function
CREATE OR REPLACE FUNCTION public.update_full_name()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    NEW.full_name = CONCAT(COALESCE(NEW.first_name, ''), ' ', COALESCE(NEW.last_name, ''));
    RETURN NEW;
END;
$$;