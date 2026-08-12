CREATE TABLE IF NOT EXISTS customers (
  id VARCHAR(64) PRIMARY KEY,
  reference VARCHAR(80) NOT NULL UNIQUE,
  full_name VARCHAR(160) NOT NULL,
  verification_value VARCHAR(80) NOT NULL,
  preferred_language ENUM('en', 'hi', 'hinglish') NOT NULL DEFAULT 'en',
  do_not_call BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS loans (
  id VARCHAR(64) PRIMARY KEY,
  customer_id VARCHAR(64) NOT NULL,
  loan_type VARCHAR(120) NOT NULL,
  overdue_amount DECIMAL(12, 2) NOT NULL,
  days_past_due INT NOT NULL,
  status ENUM('OVERDUE', 'PAID', 'DISPUTED') NOT NULL DEFAULT 'OVERDUE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_loans_customer FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE IF NOT EXISTS calls (
  id VARCHAR(96) PRIMARY KEY,
  customer_id VARCHAR(64),
  state VARCHAR(40) NOT NULL,
  authenticated BOOLEAN NOT NULL DEFAULT FALSE,
  auth_failures INT NOT NULL DEFAULT 0,
  language ENUM('en', 'hi', 'hinglish') NOT NULL DEFAULT 'en',
  last_intent VARCHAR(40),
  disposition VARCHAR(40),
  started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ended_at TIMESTAMP NULL,
  metadata JSON NULL,
  INDEX idx_calls_customer_started (customer_id, started_at),
  CONSTRAINT fk_calls_customer FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE IF NOT EXISTS payment_promises (
  id VARCHAR(96) PRIMARY KEY,
  call_id VARCHAR(96) NOT NULL,
  customer_id VARCHAR(64) NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  promise_date DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ptp_call FOREIGN KEY (call_id) REFERENCES calls(id),
  CONSTRAINT fk_ptp_customer FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE IF NOT EXISTS dispositions (
  id VARCHAR(96) PRIMARY KEY,
  call_id VARCHAR(96) NOT NULL,
  customer_id VARCHAR(64) NOT NULL,
  disposition VARCHAR(40) NOT NULL,
  notes VARCHAR(1000),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_dispositions_call (call_id),
  CONSTRAINT fk_dispositions_call FOREIGN KEY (call_id) REFERENCES calls(id),
  CONSTRAINT fk_dispositions_customer FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE IF NOT EXISTS escalations (
  id VARCHAR(96) PRIMARY KEY,
  call_id VARCHAR(96) NOT NULL,
  customer_id VARCHAR(64) NOT NULL,
  reason VARCHAR(1000) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_escalations_call (call_id),
  CONSTRAINT fk_escalations_call FOREIGN KEY (call_id) REFERENCES calls(id),
  CONSTRAINT fk_escalations_customer FOREIGN KEY (customer_id) REFERENCES customers(id)
);
