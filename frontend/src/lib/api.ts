// Prosty klient API
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
// Dla MVP logujemy jako przykładowy użytkownik z init.sql
const TEMP_USER_ID = '00000000-0000-0000-0000-000000000000'; // Aktualne zapytania korzystają z bazy bez autentyfikacji, aby działało poprawnie, trzeba userId, załóżmy pobieranie mockowanego user_id

// UWAGA: Dla uproszczenia MVP w config.json wpisujemy uuid_generate_v4 od strony bazy.
// Tutaj pobieramy uuid, który w init.sql się generuje pseudolosowo, więc lepiej będzie zapisać 
// do bazy konkretne UUID w init.sql albo pominąć validację lub pobrać użytkowników z bazy.
// W MVP zrobimy proste pole user_id = '123e4567-e89b-12d3-a456-426614174000' (i takie samo dodamy do init.sql).

// Najpierw jednak musimy zaimportować użytkownika
export const fetchProjects = async (toolType: string) => {
    // Dla MVP użyjmy stałego ID
    const userId = '123e4567-e89b-12d3-a456-426614174000';
    const response = await fetch(`${API_URL}/projects?user_id=${userId}&tool_type=${toolType}`);
    if (!response.ok) throw new Error('Błąd API');
    return response.json();
};

export const saveProject = async (projectData: any) => {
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
