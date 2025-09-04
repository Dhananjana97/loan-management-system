-- Create view for monthly analytics
CREATE OR REPLACE VIEW public.monthly_analytics AS
SELECT 
  user_id,
  DATE_TRUNC('month', payment_date) as month,
  SUM(interest_amount) as total_interest_received,
  SUM(principal_amount) as total_principal_received,
  COUNT(*) as payment_count
FROM public.payments
GROUP BY user_id, DATE_TRUNC('month', payment_date);

-- Create view for loan summary
CREATE OR REPLACE VIEW public.loan_summary AS
SELECT 
  l.user_id,
  COUNT(*) as total_loans,
  SUM(l.principal_amount) as total_amount_lent,
  SUM(l.remaining_principal) as total_outstanding,
  SUM(CASE WHEN l.status = 'active' THEN l.remaining_principal * (l.interest_rate / 100) ELSE 0 END) as expected_monthly_interest
FROM public.loans l
GROUP BY l.user_id;

-- Create view for customer loan details
CREATE OR REPLACE VIEW public.customer_loan_details AS
SELECT 
  c.id as customer_id,
  c.name as customer_name,
  c.phone,
  c.email,
  l.id as loan_id,
  l.principal_amount,
  l.remaining_principal,
  l.interest_rate,
  l.loan_date,
  l.status,
  l.remaining_principal * (l.interest_rate / 100) as monthly_interest_due,
  c.user_id
FROM public.customers c
LEFT JOIN public.loans l ON c.id = l.customer_id;
