const express = require('express');
const router = express.Router();
const pool = require('../db');

// Pobieranie wszystkich projektów dla użytkownika i typu narzędzia
router.get('/', async (req, res) => {
    try {
        const { user_id, tool_type } = req.query;

        if (!user_id || !tool_type) {
            return res.status(400).json({ error: 'Brak user_id lub tool_type' });
        }

        const { rows } = await pool.query(
            'SELECT * FROM projects WHERE user_id = $1 AND tool_type = $2 ORDER BY updated_at DESC',
            [user_id, tool_type]
        );

        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Błąd podczas pobierania projektów' });
    }
});

// Zapis nowego projektu lub aktualizacja istniejącego
router.post('/', async (req, res) => {
    try {
        const { id, user_id, name, tool_type, configuration } = req.body;

        if (!user_id || !name || !tool_type || !configuration) {
            return res.status(400).json({ error: 'Brak wymaganych danych projektu' });
        }

        let project;

        if (id) {
            // Aktualizacja
            const { rows } = await pool.query(
                `UPDATE projects 
         SET name = $1, configuration = $2, updated_at = CURRENT_TIMESTAMP 
         WHERE id = $3 AND user_id = $4 
         RETURNING *`,
                [name, configuration, id, user_id]
            );
            project = rows[0];
            if (!project) {
                return res.status(404).json({ error: 'Nie znaleziono projektu do aktualizacji' });
            }
        } else {
            // Zapis nowego
            const { rows } = await pool.query(
                `INSERT INTO projects (user_id, name, tool_type, configuration) 
         VALUES ($1, $2, $3, $4) 
         RETURNING *`,
                [user_id, name, tool_type, configuration]
            );
            project = rows[0];
        }

        res.status(id ? 200 : 201).json(project);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Błąd podczas zapisywania projektu' });
    }
});

// Pobranie konkretnego projektu po ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { rows } = await pool.query('SELECT * FROM projects WHERE id = $1', [id]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Projekt nie znaleziony' });
        }

        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Błąd podczas pobierania projektu' });
    }
});

module.exports = router;
