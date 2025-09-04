-- Create payments table
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  loan_id UUID NOT NULL REFERENCES public.loans(id) ON DELETE CASCADE,
  payment_type TEXT NOT NULL CHECK (payment_type IN ('interest', 'principal', 'both')),
  amount DECIMAL(15,2) NOT NULL,
  interest_amount DECIMAL(15,2) DEFAULT 0,
  principal_amount DECIMAL(15,2) DEFAULT 0,
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expected_interest DECIMAL(15,2), -- Expected interest for the month
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Enable RLS
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "payments_select_own" ON public.payments 
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "payments_insert_own" ON public.payments 
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "payments_update_own" ON public.payments 
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "payments_delete_own" ON public.payments 
  FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS payments_user_id_idx ON public.payments(user_id);
CREATE INDEX IF NOT EXISTS payments_loan_id_idx ON public.payments(loan_id);
CREATE INDEX IF NOT EXISTS payments_payment_date_idx ON public.payments(payment_date);
CREATE INDEX IF NOT EXISTS payments_payment_type_idx ON public.payments(payment_type);

-- Function to update loan remaining principal when principal payment is made
CREATE OR REPLACE FUNCTION update_loan_principal()
RETURNS TRIGGER AS $$
BEGIN
  -- Update remaining principal when principal payment is made
  IF NEW.principal_amount > 0 THEN
    UPDATE public.loans 
    SET remaining_principal = remaining_principal - NEW.principal_amount,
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

-- Trigger to update loan principal on payment insert
CREATE TRIGGER update_loan_principal_trigger
  AFTER INSERT ON public.payments
  FOR EACH ROW
  EXECUTE FUNCTION update_loan_principal();
