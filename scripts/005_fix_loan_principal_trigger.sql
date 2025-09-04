-- Drop existing trigger and function if they exist
DROP TRIGGER IF EXISTS update_loan_principal_trigger ON public.payments;
DROP FUNCTION IF EXISTS update_loan_principal();

-- Create improved function to update loan remaining principal
CREATE OR REPLACE FUNCTION update_loan_principal()
RETURNS TRIGGER AS $$
BEGIN
  -- Update remaining principal when principal payment is made
  IF NEW.principal_amount > 0 THEN
    UPDATE public.loans 
    SET remaining_principal = GREATEST(remaining_principal - NEW.principal_amount, 0),
        updated_at = NOW()
    WHERE id = NEW.loan_id;
    
    -- Mark loan as completed if remaining principal is 0 or less
    UPDATE public.loans 
    SET status = 'completed',
        updated_at = NOW()
    WHERE id = NEW.loan_id AND remaining_principal <= 0;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update loan principal on payment insert
CREATE TRIGGER update_loan_principal_trigger
  AFTER INSERT ON public.payments
  FOR EACH ROW
  EXECUTE FUNCTION update_loan_principal();

-- Also create trigger for payment updates (in case payments are edited)
CREATE TRIGGER update_loan_principal_update_trigger
  AFTER UPDATE ON public.payments
  FOR EACH ROW
  WHEN (OLD.principal_amount IS DISTINCT FROM NEW.principal_amount)
  EXECUTE FUNCTION handle_payment_update();

-- Function to handle payment updates
CREATE OR REPLACE FUNCTION handle_payment_update()
RETURNS TRIGGER AS $$
BEGIN
  -- Reverse the old principal payment
  IF OLD.principal_amount > 0 THEN
    UPDATE public.loans 
    SET remaining_principal = remaining_principal + OLD.principal_amount,
        updated_at = NOW()
    WHERE id = OLD.loan_id;
  END IF;
  
  -- Apply the new principal payment
  IF NEW.principal_amount > 0 THEN
    UPDATE public.loans 
    SET remaining_principal = GREATEST(remaining_principal - NEW.principal_amount, 0),
        updated_at = NOW()
    WHERE id = NEW.loan_id;
    
    -- Mark loan as completed if remaining principal is 0 or less
    UPDATE public.loans 
    SET status = 'completed',
        updated_at = NOW()
    WHERE id = NEW.loan_id AND remaining_principal <= 0;
  END IF;
  
  -- Reactivate loan if it was completed but now has remaining principal
  UPDATE public.loans 
  SET status = 'active',
      updated_at = NOW()
  WHERE id = NEW.loan_id AND remaining_principal > 0 AND status = 'completed';
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
