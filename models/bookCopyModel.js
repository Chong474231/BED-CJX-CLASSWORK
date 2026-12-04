const sql = require('mssql');
const dbConfig = require('../dbConfig');





// Check whether a book copy is available



async function checkAvailable(isbn, copyNo) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .query(`
                SELECT Status FROM BookCopy
                WHERE ISBN = @isbn AND CopyNo = @copyNo
            `);

        if (result.recordset.length === 0)
            return null;

        return result.recordset[0].Status === 'D';

    } finally {
        if (connection) await connection.close();
    }
}

// Mark a book copy as rented
async function markRented(isbn, copyNo) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .query(`
                UPDATE BookCopy SET Status = 'M'
                WHERE ISBN = @isbn AND CopyNo = @copyNo
            `);

    } finally {
        if (connection) await connection.close();
    }
}

// Mark a book copy as returned
async function markReturned(isbn, copyNo) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .query(`
                UPDATE BookCopy SET Status = 'D'
                WHERE ISBN = @isbn AND CopyNo = @copyNo
            `);

    } finally {
        if (connection) await connection.close();
    }
}


// Retrieve a specific book copy
async function getCopy(isbn, copyNo) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .query(`
                SELECT ISBN, CopyNo, RentalRate, Status
                FROM BookCopy
                WHERE ISBN = @isbn AND CopyNo = @copyNo
            `);

        return result.recordset[0] || null;

    } finally {
        if (connection) await connection.close();
    }
}

// Update the rental rate
async function updateCopy(isbn, copyNo, rentalRate) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .input('rentalRate', sql.SmallMoney, rentalRate)
            .query(`
                UPDATE BookCopy
                SET RentalRate = @rentalRate
                OUTPUT INSERTED.*
                WHERE ISBN = @isbn AND CopyNo = @copyNo
            `);

        return result.recordset[0] || null;

    } finally {
        if (connection) await connection.close();
    }
}

// Delete a specific book copy
async function deleteCopy(isbn, copyNo) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .query(`
                DELETE FROM BookCopy
                WHERE ISBN = @isbn AND CopyNo = @copyNo
            `);

        return result.rowsAffected[0] > 0;

    } finally {
        if (connection) await connection.close();
    }
}

// Create a new book copy
async function createCopy(isbn, copyNo, rentalRate) {
    let connection;

    try {
        connection = await sql.connect(dbConfig);

        const result = await connection.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .input('rentalRate', sql.SmallMoney, rentalRate)
            .input('status', sql.Char(1), 'D')
           .query(`
    INSERT INTO BookCopy
        (ISBN, CopyNo, DateIn, RentalRate, Status)
    OUTPUT INSERTED.*
    VALUES
        (@isbn, @copyNo, CAST(GETDATE() AS DATE),
         @rentalRate, @status)
`);

        return result.recordset[0] || null;

    } finally {
        if (connection) await connection.close();
    }
}

module.exports = {
    getCopy,
    updateCopy,
    deleteCopy,
    checkAvailable,
    markRented,
    markReturned,
    createCopy
};