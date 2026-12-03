const sql = require('mssql');
const dbConfig = require('../dbConfig');

// GET all books, including title search
async function getAllBooks(title) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();

        let query = 'SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book';

        if (title) {
            query += " WHERE Title LIKE '%' + @title + '%'";
            request.input('title', sql.VarChar(200), title);
        }

        const result = await request.query(query);
        return result.recordset;

    } finally {
        if (connection) await connection.close();
    }
}

// GET one book by ISBN
async function getBookByIsbn(isbn) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .query(`
                SELECT ISBN, Title, YearPublish, PublisherID, BookCat
                FROM Book
                WHERE ISBN = @isbn
            `);

        return result.recordset[0] || null;

    } finally {
        if (connection) await connection.close();
    }
}

// POST a new book and its author relationship
async function createBook(isbn, title, yearPublish,
    publisherId, bookCat, authorId) {

    let connection;
    let transaction;

    try {
        connection = await sql.connect(dbConfig);
        transaction = new sql.Transaction(connection);

        await transaction.begin();

        const book = transaction.request();

        book.input('isbn', sql.Char(10), isbn);
        book.input('title', sql.VarChar(200), title);
        book.input('yearPublish', sql.Char(4), yearPublish);
        book.input('publisherId', sql.SmallInt, publisherId);
        book.input('bookCat', sql.Char(2), bookCat);

        const result = await book.query(`
            INSERT INTO Book
            (ISBN, Title, YearPublish, PublisherID, BookCat)
            OUTPUT INSERTED.*
            VALUES
            (@isbn, @title, @yearPublish, @publisherId, @bookCat)
        `);

        const author = transaction.request();

        author.input('isbn', sql.Char(10), isbn);
        author.input('authorId', sql.SmallInt, authorId);

        await author.query(`
            INSERT INTO BookAuthor (ISBN, AuthorID)
            VALUES (@isbn, @authorId)
        `);

        await transaction.commit();

        return result.recordset[0];

    } catch (err) {
        if (transaction) {
            try {
                await transaction.rollback();
            } catch (rollbackErr) {
                console.error(rollbackErr);
            }
        }

        throw err;

    } finally {
        if (connection) await connection.close();
    }
}

// Export ALL three functions
module.exports = {
    getAllBooks,
    getBookByIsbn,
    createBook
};