// Prosty klient API
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// UWAGA: Dla uproszczenia MVP w config.json wpisujemy uuid_generate_v4 od strony bazy.
// Tutaj pobieramy uuid, który w init.sql się generuje pseudolosowo, więc lepiej będzie zapisać 
// do bazy konkretne UUID w init.sql albo pominąć validację lub pobrać użytkowników z bazy.
// W MVP zrobimy proste pole user_id = '123e4567-e89b-12d3-a456-426614174000' (i takie samo dodamy do init.sql).

// Najpierw jednak musimy zaimportować użytkownika
export interface Project {
    id?: string;
    user_id?: string;
    name: string;
    tool_type: string;
    configuration: any;
    created_at?: string;
    updated_at?: string;
}

export const fetchProjects = async (toolType: string): Promise<Project[]> => {
    const userId = '123e4567-e89b-12d3-a456-426614174000';
    const response = await fetch(`${API_URL}/projects?user_id=${userId}&tool_type=${toolType}`);
    if (!response.ok) throw new Error('Błąd API');
    return response.json();
};

export const saveProject = async (projectData: Project) => {
    const userId = '123e4567-e89b-12d3-a456-426614174000';
    const data = { ...projectData, user_id: userId };

    const response = await fetch(`${API_URL}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error('Błąd API podczas zapisu');
    return response.json();
};

export const deleteProject = async (id: string) => {
    const response = await fetch(`${API_URL}/projects/${id}`, {
        method: 'DELETE',
    });
    if (!response.ok) throw new Error('Błąd API podczas usuwania');
    return response.json();
};
