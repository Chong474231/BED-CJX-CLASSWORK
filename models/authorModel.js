const sql = require('mssql');
const dbConfig = require('../dbConfig');

// GET all authors
async function getAllAuthors() {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .query('SELECT * FROM Author');

        return result.recordset;

    } finally {
        if (connection) await connection.close();
    }
}

// GET author by ID
async function getAuthorById(id) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('id', sql.Int, id)
            .query('SELECT * FROM Author WHERE AuthorID = @id');

        return result.recordset[0] || null;

    } finally {
        if (connection) await connection.close();
    }
}

// CREATE a new author
async function createAuthor(id, name) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('id', sql.Int, id)
            .input('name', sql.NVarChar, name)
            .query(`
                INSERT INTO Author (AuthorID, Name)
                OUTPUT INSERTED.*
                VALUES (@id, @name)
            `);

        return result.recordset[0];

    } finally {
        if (connection) await connection.close();
    }
}

// UPDATE an existing author
async function updateAuthor(id, name) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('id', sql.Int, id)
            .input('name', sql.NVarChar, name)
            .query(`
                UPDATE Author
                SET Name = @name
                OUTPUT INSERTED.*
                WHERE AuthorID = @id
            `);

        return result.recordset[0] || null;

    } finally {
        if (connection) await connection.close();
    }
}

// DELETE an author
async function deleteAuthor(id) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM Author WHERE AuthorID = @id');

        return result.rowsAffected[0] > 0;

    } finally {
        if (connection) await connection.close();
    }
}

// Export all five functions
module.exports = {
    getAllAuthors,
    getAuthorById,
    createAuthor,
    updateAuthor,
    deleteAuthor
};