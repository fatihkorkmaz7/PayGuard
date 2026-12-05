-- PayGuard Veritabani Tablolari ve Indeksleri

CREATE TABLE audit_logs (
	id INTEGER NOT NULL, 
	company_id INTEGER, 
	actor_user_id INTEGER, 
	action_type VARCHAR(128) NOT NULL, 
	entity_type VARCHAR(128), 
	entity_id VARCHAR(128), 
	ip_address VARCHAR(64), 
	payload_json JSON, 
	prev_hash VARCHAR(64), 
	record_hash VARCHAR(64), 
	created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(company_id) REFERENCES companies (id) ON DELETE SET NULL, 
	FOREIGN KEY(actor_user_id) REFERENCES users (id) ON DELETE SET NULL
);

CREATE TABLE companies (
	id INTEGER NOT NULL, 
	company_code VARCHAR(32) NOT NULL, 
	name VARCHAR(255) NOT NULL, 
	tax_number VARCHAR(32), 
	status VARCHAR(9) NOT NULL, 
	created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	PRIMARY KEY (id)
);

CREATE TABLE dealers (
	id INTEGER NOT NULL, 
	company_id INTEGER NOT NULL, 
	dealer_code VARCHAR(64) NOT NULL, 
	name VARCHAR(255) NOT NULL, 
	region VARCHAR(128), 
	status VARCHAR(6) NOT NULL, 
	created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL, city VARCHAR(64), latitude FLOAT, longitude FLOAT, is_headquarters BOOLEAN NOT NULL DEFAULT 0, 
	PRIMARY KEY (id), 
	CONSTRAINT uq_dealers_company_dealer_code UNIQUE (company_id, dealer_code), 
	FOREIGN KEY(company_id) REFERENCES companies (id) ON DELETE RESTRICT
);

CREATE TABLE ledger_entries (
	id INTEGER NOT NULL, 
	company_id INTEGER NOT NULL, 
	wallet_id INTEGER NOT NULL, 
	transfer_id INTEGER, 
	direction VARCHAR(6) NOT NULL, 
	amount NUMERIC(18, 2) NOT NULL, 
	balance_before NUMERIC(18, 2) NOT NULL, 
	balance_after NUMERIC(18, 2) NOT NULL, 
	reference_reversal_id INTEGER, 
	created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(company_id) REFERENCES companies (id) ON DELETE RESTRICT, 
	FOREIGN KEY(wallet_id) REFERENCES wallets (id) ON DELETE RESTRICT, 
	FOREIGN KEY(transfer_id) REFERENCES transfers (id) ON DELETE RESTRICT, 
	FOREIGN KEY(reference_reversal_id) REFERENCES transfers (id) ON DELETE SET NULL
);

CREATE TABLE risk_rules (
	id INTEGER NOT NULL, 
	company_id INTEGER NOT NULL, 
	dealer_id INTEGER, 
	max_single_amount NUMERIC(18, 2) NOT NULL, 
	max_daily_amount NUMERIC(18, 2) NOT NULL, 
	maker_checker_threshold NUMERIC(18, 2) NOT NULL, 
	velocity_window_minutes INTEGER NOT NULL, 
	velocity_max_tx_count INTEGER NOT NULL, 
	auto_freeze_violation_limit INTEGER NOT NULL, 
	updated_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(company_id) REFERENCES companies (id) ON DELETE RESTRICT, 
	FOREIGN KEY(dealer_id) REFERENCES dealers (id) ON DELETE CASCADE
);

CREATE TABLE transfers (
	id INTEGER NOT NULL, 
	company_id INTEGER NOT NULL, 
	idempotency_key CHAR(32) NOT NULL, 
	type VARCHAR(12) NOT NULL, 
	sender_wallet_id INTEGER, 
	receiver_wallet_id INTEGER, 
	amount NUMERIC(18, 2) NOT NULL, 
	status VARCHAR(16) NOT NULL, 
	rejection_reason VARCHAR(512), 
	initiated_by INTEGER, 
	approved_by INTEGER, 
	created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT ck_transfer_amount_positive CHECK (amount > 0), 
	FOREIGN KEY(company_id) REFERENCES companies (id) ON DELETE RESTRICT, 
	FOREIGN KEY(sender_wallet_id) REFERENCES wallets (id) ON DELETE RESTRICT, 
	FOREIGN KEY(receiver_wallet_id) REFERENCES wallets (id) ON DELETE RESTRICT, 
	FOREIGN KEY(initiated_by) REFERENCES users (id) ON DELETE SET NULL, 
	FOREIGN KEY(approved_by) REFERENCES users (id) ON DELETE SET NULL
);

CREATE TABLE users (
	id INTEGER NOT NULL, 
	company_id INTEGER NOT NULL, 
	dealer_id INTEGER, 
	email VARCHAR(255) NOT NULL, 
	password_hash VARCHAR(255) NOT NULL, 
	role VARCHAR(15) NOT NULL, 
	failed_login_count INTEGER NOT NULL, 
	locked_until DATETIME, 
	reset_token_hash VARCHAR(255), 
	reset_token_expires_at DATETIME, 
	twofa_code_hash VARCHAR(255), 
	twofa_expires_at DATETIME, 
	created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(company_id) REFERENCES companies (id) ON DELETE RESTRICT, 
	FOREIGN KEY(dealer_id) REFERENCES dealers (id) ON DELETE SET NULL
);

CREATE TABLE wallets (
	id INTEGER NOT NULL, 
	company_id INTEGER NOT NULL, 
	dealer_id INTEGER, 
	balance NUMERIC(18, 2) NOT NULL, 
	reserved_balance NUMERIC(18, 2) NOT NULL, 
	currency VARCHAR(3) NOT NULL, 
	status VARCHAR(6) NOT NULL, 
	updated_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT ck_wallet_balance_non_negative CHECK (balance >= 0), 
	CONSTRAINT ck_wallet_reserved_non_negative CHECK (reserved_balance >= 0), 
	FOREIGN KEY(company_id) REFERENCES companies (id) ON DELETE RESTRICT, 
	FOREIGN KEY(dealer_id) REFERENCES dealers (id) ON DELETE RESTRICT
);

CREATE TABLE whitelisted_accounts (
	id INTEGER NOT NULL, 
	company_id INTEGER NOT NULL, 
	dealer_id INTEGER NOT NULL, 
	target_wallet_id INTEGER NOT NULL, 
	alias_name VARCHAR(255) NOT NULL, 
	approved_by_user_id INTEGER, 
	is_active BOOLEAN NOT NULL, 
	created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(company_id) REFERENCES companies (id) ON DELETE RESTRICT, 
	FOREIGN KEY(dealer_id) REFERENCES dealers (id) ON DELETE CASCADE, 
	FOREIGN KEY(target_wallet_id) REFERENCES wallets (id) ON DELETE RESTRICT, 
	FOREIGN KEY(approved_by_user_id) REFERENCES users (id) ON DELETE SET NULL
);

CREATE INDEX idx_audit_company_date ON audit_logs (company_id, created_at);

CREATE INDEX idx_ledger_wallet ON ledger_entries (company_id, wallet_id, created_at);

CREATE INDEX idx_transfers_velocity ON transfers (company_id, sender_wallet_id, status, created_at);

CREATE INDEX ix_audit_logs_action_type ON audit_logs (action_type);

CREATE INDEX ix_audit_logs_actor_user_id ON audit_logs (actor_user_id);

CREATE INDEX ix_audit_logs_company_id ON audit_logs (company_id);

CREATE UNIQUE INDEX ix_companies_company_code ON companies (company_code);

CREATE INDEX ix_dealers_company_id ON dealers (company_id);

CREATE INDEX ix_ledger_entries_company_id ON ledger_entries (company_id);

CREATE INDEX ix_ledger_entries_transfer_id ON ledger_entries (transfer_id);

CREATE INDEX ix_ledger_entries_wallet_id ON ledger_entries (wallet_id);

CREATE INDEX ix_risk_rules_company_id ON risk_rules (company_id);

CREATE INDEX ix_risk_rules_dealer_id ON risk_rules (dealer_id);

CREATE INDEX ix_transfers_company_id ON transfers (company_id);

CREATE INDEX ix_transfers_receiver_wallet_id ON transfers (receiver_wallet_id);

CREATE INDEX ix_transfers_sender_wallet_id ON transfers (sender_wallet_id);

CREATE INDEX ix_users_company_id ON users (company_id);

CREATE INDEX ix_users_dealer_id ON users (dealer_id);

CREATE UNIQUE INDEX ix_users_email ON users (email);

CREATE INDEX ix_wallets_company_id ON wallets (company_id);

CREATE UNIQUE INDEX ix_wallets_dealer_id ON wallets (dealer_id);

CREATE INDEX ix_whitelisted_accounts_company_id ON whitelisted_accounts (company_id);

CREATE INDEX ix_whitelisted_accounts_dealer_id ON whitelisted_accounts (dealer_id);

CREATE UNIQUE INDEX uq_transfers_company_idempotency ON transfers (company_id, idempotency_key);
