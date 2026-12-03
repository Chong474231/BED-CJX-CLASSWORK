require('dotenv').config();
const bookCopyController = require('./controllers/bookCopyController');
const bookController = require('./controllers/bookController');
const authorController = require('./controllers/authorController');
const express = require('express');
const sql = require('mssql');
const app = express();



app.use(express.json());

const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  options: {
    encrypt: true,
    trustServerCertificate: true
  }
};

// Homepage
app.get('/', (req, res) => {
  res.send('Welcome to the Book Category API');
});

// Categories
app.get('/categories', (req, res) => {
  res.json([
    { id: 1, name: 'Fiction' },
    { id: 2, name: 'Non-Fiction' },
    { id: 3, name: 'Biography' }
  ]);
});

// About
app.get('/about', (req, res) => {
  res.send('I am a Year 1 IT student at Ngee Ann Polytechnic.');
});


  
// Get all publishers
app.get('/publishers', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .query('SELECT * FROM Publisher');

    res.status(200).json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Author routes — MVC structure

app.get('/authors', authorController.getAllAuthors);

app.get('/authors/:id', authorController.getAuthorById);

app.post('/authors', authorController.createAuthor);

app.put('/authors/:id', authorController.updateAuthor);

app.delete('/authors/:id', authorController.deleteAuthor);

// Get publisher by ID
app.get('/publishers/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query('SELECT * FROM Publisher WHERE PublisherID = @id');

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Publisher not found' });
    }

    res.status(200).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Create publisher
app.post('/publishers', async (req, res) => {
  const { PublisherID, Name } = req.body || {};

  // Validate the input
  if (!Number.isInteger(PublisherID) || PublisherID <= 0 ||
      typeof Name !== 'string' || !Name.trim()) {
    return res.status(400).json({
      error: 'Valid PublisherID and Name are required'
    });
  }

  try {
    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
      .input('id', sql.Int, PublisherID)
      .input('name', sql.NVarChar, Name.trim())
      .query(`
        INSERT INTO Publisher (PublisherID, Name)
        OUTPUT INSERTED.PublisherID, INSERTED.Name
        VALUES (@id, @name)
      `);

    res.status(201).json(result.recordset[0]);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Update publisher
app.put('/publishers/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { Name } = req.body || {};

  if (!Number.isInteger(id) || id <= 0 ||
      typeof Name !== 'string' || !Name.trim()) {
    return res.status(400).json({ error: 'Invalid input' });
  }

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('id', sql.Int, id)
      .input('name', sql.NVarChar, Name.trim())
      .query(`
        UPDATE Publisher
        SET Name = @name
        OUTPUT INSERTED.PublisherID, INSERTED.Name
        WHERE PublisherID = @id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Publisher not found' });
    }

    res.status(200).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Delete publisher
app.delete('/publishers/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query('DELETE FROM Publisher WHERE PublisherID = @id');

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Publisher not found' });
    }

    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Book routes — MVC structure

app.get('/books', bookController.getAllBooks);

app.get('/books/:isbn', bookController.getBookByIsbn);

app.post('/books', bookController.createBook);

// BookCopy routes — MVC structure

app.get('/books/:isbn/copies/:copyNo',
    bookCopyController.getCopy);

app.put('/books/:isbn/copies/:copyNo',
    bookCopyController.updateCopy);

app.delete('/books/:isbn/copies/:copyNo',
    bookCopyController.deleteCopy);

app.put('/books/:isbn/copies/:copyNo/rent',
    bookCopyController.rentCopy);

app.put('/books/:isbn/copies/:copyNo/return',
    bookCopyController.returnCopy);
// Start server
app.listen(3000, () => {
  console.log('Listening on port 3000');
});
