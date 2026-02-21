-- init.sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tworzenie prostej tabeli users dla MVP
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Przykładowy użytkownik (do logowania lokalnie)
-- hasło: admin (zahashowane np. bcrypt)
INSERT INTO users (id, email, password_hash)
VALUES ('123e4567-e89b-12d3-a456-426614174000', 'admin@ssp-portal.local', '$2b$10$xyz...')
ON CONFLICT (email) DO NOTHING;

-- Tabela projects z architekturą Single Table Inheritance z JSONB dla konfiguracji narzędzia
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    tool_type VARCHAR(50) NOT NULL, -- np. 'lighting_calc', 'voltage_calc'
    configuration JSONB NOT NULL,   -- Pełny stan aplikacji (context + selections)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indeks dla szybkiego wyszukiwania projektów danego typu dla użytkownika
CREATE INDEX idx_projects_user_tool ON projects(user_id, tool_type);
