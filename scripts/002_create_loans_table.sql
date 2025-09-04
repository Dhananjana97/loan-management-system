-- Create loans table
CREATE TABLE IF NOT EXISTS public.loans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  principal_amount DECIMAL(15,2) NOT NULL,
  interest_rate DECIMAL(5,2) NOT NULL, -- Monthly interest rate percentage
  loan_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'defaulted')),
  remaining_principal DECIMAL(15,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Enable RLS
ALTER TABLE public.loans ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "loans_select_own" ON public.loans 
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "loans_insert_own" ON public.loans 
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "loans_update_own" ON public.loans 
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "loans_delete_own" ON public.loans 
  FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS loans_user_id_idx ON public.loans(user_id);
CREATE INDEX IF NOT EXISTS loans_customer_id_idx ON public.loans(customer_id);
CREATE INDEX IF NOT EXISTS loans_status_idx ON public.loans(status);

-- Function to initialize remaining_principal
CREATE OR REPLACE FUNCTION set_remaining_principal()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.remaining_principal IS NULL THEN
    NEW.remaining_principal := NEW.principal_amount;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to set remaining_principal on insert
CREATE TRIGGER set_remaining_principal_trigger
  BEFORE INSERT ON public.loans
  FOR EACH ROW
  EXECUTE FUNCTION set_remaining_principal();
