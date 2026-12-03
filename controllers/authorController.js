const authorModel = require('../models/authorModel');

// GET all authors
async function getAllAuthors(req, res) {
    try {
        const authors = await authorModel.getAllAuthors();

        res.status(200).json(authors);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// GET author by ID
async function getAuthorById(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid ID' });
    }

    try {
        const author = await authorModel.getAuthorById(id);

        if (author === null) {
            return res.status(404).json({ error: 'Author not found' });
        }

        res.status(200).json(author);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// CREATE a new author
async function createAuthor(req, res) {
    const { id, name } = req.body;

    try {
        const author = await authorModel.createAuthor(id, name);

        res.status(201).json(author);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// UPDATE an existing author
async function updateAuthor(req, res) {
    const id = Number(req.params.id);
    const { name } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid author id' });
    }

    try {
        const author = await authorModel.updateAuthor(id, name);

        if (author === null) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(author);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// DELETE an author
async function deleteAuthor(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid author id' });
    }

    try {
        const deleted = await authorModel.deleteAuthor(id);

        if (deleted === false) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(204).send();

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// Export all five Controller functions
module.exports = {
    getAllAuthors,
    getAuthorById,
    createAuthor,
    updateAuthor,
    deleteAuthor
};