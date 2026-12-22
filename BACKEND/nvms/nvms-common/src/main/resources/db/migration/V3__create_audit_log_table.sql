CREATE SCHEMA IF NOT EXISTS common;

CREATE TABLE common.audit_logs (
    id BIGSERIAL PRIMARY KEY,
    log_type VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    username VARCHAR(150),
    ip_address VARCHAR(50),
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Indexes for fast searching/filtering
CREATE INDEX idx_audit_log_type ON common.audit_logs(log_type);
CREATE INDEX idx_audit_username ON common.audit_logs(username);
CREATE INDEX idx_audit_timestamp ON common.audit_logs(timestamp);