const publisherModel = require('../models/publisherModel');

// GET all publishers
async function getAllPublishers(req, res) {
    try {
        const publishers = await publisherModel.getAllPublishers();

        res.status(200).json(publishers);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// GET publisher by ID
async function getPublisherById(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid ID' });
    }

    try {
        const publisher = await publisherModel.getPublisherById(id);

        if (publisher === null) {
            return res.status(404).json({
                error: 'Publisher not found'
            });
        }

        res.status(200).json(publisher);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// CREATE publisher
async function createPublisher(req, res) {
    const { PublisherID, Name } = req.body || {};

    if (!Number.isInteger(PublisherID) || PublisherID <= 0 ||
        typeof Name !== 'string' || !Name.trim()) {

        return res.status(400).json({
            error: 'Valid PublisherID and Name are required'
        });
    }

    try {
        const publisher = await publisherModel.createPublisher(
            PublisherID, Name.trim()
        );

        res.status(201).json(publisher);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// UPDATE publisher
async function updatePublisher(req, res) {
    const id = Number(req.params.id);
    const { Name } = req.body || {};

    if (!Number.isInteger(id) || id <= 0 ||
        typeof Name !== 'string' || !Name.trim()) {

        return res.status(400).json({ error: 'Invalid input' });
    }

    try {
        const publisher = await publisherModel.updatePublisher(
            id, Name.trim()
        );

        if (publisher === null) {
            return res.status(404).json({
                error: 'Publisher not found'
            });
        }

        res.status(200).json(publisher);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// DELETE publisher
async function deletePublisher(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid ID' });
    }

    try {
        const deleted = await publisherModel.deletePublisher(id);

        if (deleted === false) {
            return res.status(404).json({
                error: 'Publisher not found'
            });
        }

        res.status(204).send();

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// Export all five functions
module.exports = {
    getAllPublishers,
    getPublisherById,
    createPublisher,
    updatePublisher,
    deletePublisher
};