-- V2__seed_roles.sql
-- Seed default system roles once during database migration with both system user and role audit metadata

INSERT INTO auth.roles (
    public_id, 
    version, 
    tenant_id, 
    name, 
    is_system_role,
    created_at, 
    created_by,
    created_role,
    updated_at,  
    updated_by,  
    updated_role, 
    is_deleted
)
VALUES 
    (gen_random_uuid(), 0, 'DEFAULT_TENANT', 'SUPERADMIN', TRUE, CURRENT_TIMESTAMP, 'SYSTEM', 'ROLE_SYSTEM', CURRENT_TIMESTAMP,  'SYSTEM', 'ROLE_SYSTEM', FALSE),
    (gen_random_uuid(), 0, 'DEFAULT_TENANT', 'ADMIN', TRUE, CURRENT_TIMESTAMP, 'SYSTEM', 'ROLE_SYSTEM', CURRENT_TIMESTAMP,  'SYSTEM', 'ROLE_SYSTEM', FALSE),
    (gen_random_uuid(), 0, 'DEFAULT_TENANT', 'PROJECT_MANAGER', TRUE, CURRENT_TIMESTAMP, 'SYSTEM', 'ROLE_SYSTEM', CURRENT_TIMESTAMP,  'SYSTEM', 'ROLE_SYSTEM', FALSE)
ON CONFLICT (name) DO NOTHING;