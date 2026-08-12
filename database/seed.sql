INSERT INTO customers (
  id,
  reference,
  full_name,
  verification_value,
  preferred_language,
  do_not_call
) VALUES (
  'cust_demo_001',
  'cust_demo_001',
  'Rahul Sharma',
  '0426',
  'en',
  FALSE
) ON DUPLICATE KEY UPDATE
  full_name = VALUES(full_name),
  verification_value = VALUES(verification_value),
  preferred_language = VALUES(preferred_language),
  do_not_call = VALUES(do_not_call);

INSERT INTO loans (
  id,
  customer_id,
  loan_type,
  overdue_amount,
  days_past_due,
  status
) VALUES (
  'loan_demo_001',
  'cust_demo_001',
  'Personal Loan',
  8499.00,
  12,
  'OVERDUE'
) ON DUPLICATE KEY UPDATE
  loan_type = VALUES(loan_type),
  overdue_amount = VALUES(overdue_amount),
  days_past_due = VALUES(days_past_due),
  status = VALUES(status);
