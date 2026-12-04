const bookModel = require('../models/bookModel');
const Joi = require('joi');
const bookCopyModel = require('../models/bookCopyModel');

// Validation schema
const copySchema = Joi.object({
    isbn: Joi.string().length(10).required(),
    copyNo: Joi.number().integer().min(1).required()
});

// 1. GET a specific book copy
async function getCopy(req, res) {
    try {
        const copy = await bookCopyModel.getCopy(
            req.params.isbn,
            req.params.copyNo
        );

        if (copy === null)
            return res.status(404).json({ error: 'Not found' });

        res.status(200).json(copy);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// 2. UPDATE rental rate
async function updateCopy(req, res) {
    try {
        const copy = await bookCopyModel.updateCopy(
            req.params.isbn,
            req.params.copyNo,
            req.body.rentalRate
        );

        if (copy === null)
            return res.status(404).json({ error: 'Not found' });

        res.status(200).json(copy);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// 3. DELETE a book copy
async function deleteCopy(req, res) {
    try {
        const deleted = await bookCopyModel.deleteCopy(
            req.params.isbn,
            req.params.copyNo
        );

        if (!deleted)
            return res.status(404).json({ error: 'Not found' });

        res.status(204).send();

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// 4. RENT a book copy
async function rentCopy(req, res) {
    const { error, value } = copySchema.validate(req.params);

    if (error)
        return res.status(400).json({
            error: error.details[0].message
        });

    try {
        const available = await bookCopyModel.checkAvailable(
            value.isbn,
            value.copyNo
        );

        if (available === null)
            return res.status(404).json({ error: 'Not found' });

        if (available === false)
            return res.status(409).json({
                error: 'Copy is already rented'
            });

        await bookCopyModel.markRented(
            value.isbn,
            value.copyNo
        );

        res.status(200).json({
            ISBN: value.isbn,
            copyNo: value.copyNo,
            Status: 'M'
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// 5. RETURN a book copy
async function returnCopy(req, res) {
    const { error, value } = copySchema.validate(req.params);

    if (error)
        return res.status(400).json({
            error: error.details[0].message
        });

    try {
        const available = await bookCopyModel.checkAvailable(
            value.isbn,
            value.copyNo
        );

        if (available === null)
            return res.status(404).json({ error: 'Not found' });

        if (available === true)
            return res.status(409).json({
                error: 'Copy is not rented'
            });

        await bookCopyModel.markReturned(
            value.isbn,
            value.copyNo
        );

        res.status(200).json({
            ISBN: value.isbn,
            copyNo: value.copyNo,
            Status: 'D'
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

async function createCopy(req, res) {
    const body = req.body || {};

    const { error, value } = addCopySchema.validate({
        isbn: req.params.isbn,
        copyNo: body.copyNo,
        rentalRate: body.rentalRate
    });

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

try {
    const book = await bookModel.getBookByIsbn(value.isbn);

    if (book === null) {
        return res.status(404).json({ error: 'Not found' });
    }
    
const existing = await bookCopyModel.getCopy(value.isbn, value.copyNo);

if (existing !== null) {
    return res.status(409).json({ error: 'Copy already exists' });
}
    const newCopy = await bookCopyModel.createCopy(
    value.isbn,
    value.copyNo,
    value.rentalRate
);

return res.status(201).json(newCopy);

} catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
}
}

// Export all Controller functions
module.exports = {
    getCopy,
    updateCopy,
    deleteCopy,
    rentCopy,
    returnCopy,
    createCopy
};

const addCopySchema = Joi.object({
    isbn: Joi.string().length(10).required(),
    copyNo: Joi.number().integer().min(1).max(255).required(),
    rentalRate: Joi.number().min(2.5).required()
});