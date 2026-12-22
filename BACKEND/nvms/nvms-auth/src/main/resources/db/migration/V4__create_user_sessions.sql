CREATE TABLE auth.user_sessions (
    id BIGSERIAL PRIMARY KEY,
    public_id UUID NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    refresh_token VARCHAR(512) NOT NULL UNIQUE,
    refresh_token_expiry TIMESTAMP NOT NULL,
    device_info VARCHAR(255),
    ip_address VARCHAR(50),
    last_active TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_sessions_user FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE INDEX idx_user_sessions_token ON auth.user_sessions(refresh_token);
CREATE INDEX idx_user_sessions_user ON auth.user_sessions(user_id);