CREATE SCHEMA IF NOT EXISTS auth;

-- Roles Table
CREATE TABLE auth.roles (
    id BIGSERIAL PRIMARY KEY,
    public_id UUID NOT NULL UNIQUE,
    version BIGINT NOT NULL DEFAULT 0,
    tenant_id VARCHAR(50) NOT NULL DEFAULT 'DEFAULT_TENANT',
    name VARCHAR(50) NOT NULL UNIQUE,
    is_system_role BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,  
    created_by VARCHAR(100),
    created_role VARCHAR(50),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_by VARCHAR(100),   
    updated_role VARCHAR(50),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at TIMESTAMP WITH TIME ZONE,
    deleted_by VARCHAR(100)
);

-- Users Table
CREATE TABLE auth.users (
    id BIGSERIAL PRIMARY KEY,
    public_id UUID NOT NULL UNIQUE,
    version BIGINT NOT NULL DEFAULT 0,
    tenant_id VARCHAR(50) NOT NULL DEFAULT 'DEFAULT_TENANT',
    emp_id VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    mobile VARCHAR(20),
    dob DATE,
    password VARCHAR(255) NOT NULL,
    failed_login_attempts INT NOT NULL DEFAULT 0,
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    lock_time TIMESTAMP WITH TIME ZONE,
    logged_in BOOLEAN NOT NULL DEFAULT FALSE,
    role_id BIGINT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,  
    created_by VARCHAR(100),
    created_role VARCHAR(50),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_by VARCHAR(100),   
    updated_role VARCHAR(50),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at TIMESTAMP WITH TIME ZONE,
    deleted_by VARCHAR(100),
    CONSTRAINT fk_user_role FOREIGN KEY (role_id) REFERENCES auth.roles(id)
);

-- Index for performance
CREATE INDEX idx_user_email ON auth.users (email);
CREATE INDEX idx_user_emp_id ON auth.users (emp_id);