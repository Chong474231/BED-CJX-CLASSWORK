require('dotenv').config();

const express = require('express');

const bookCopyController = require('./controllers/bookCopyController');
const bookController = require('./controllers/bookController');
const authorController = require('./controllers/authorController');
const publisherController = require('./controllers/publisherController');
const generalController = require('./controllers/generalController');

const app = express();

app.use(express.json());

// General routes
app.get('/', generalController.getHome);
app.get('/categories', generalController.getCategories);
app.get('/about', generalController.getAbout);

// Author routes
app.get('/authors', authorController.getAllAuthors);
app.get('/authors/:id', authorController.getAuthorById);
app.post('/authors', authorController.createAuthor);
app.put('/authors/:id', authorController.updateAuthor);
app.delete('/authors/:id', authorController.deleteAuthor);

// Publisher routes
app.get('/publishers', publisherController.getAllPublishers);
app.get('/publishers/:id', publisherController.getPublisherById);
app.post('/publishers', publisherController.createPublisher);
app.put('/publishers/:id', publisherController.updatePublisher);
app.delete('/publishers/:id', publisherController.deletePublisher);

// Book routes
app.get('/books', bookController.getAllBooks);
app.get('/books/:isbn', bookController.getBookByIsbn);
app.post('/books', bookController.createBook);

// BookCopy routes
app.get('/books/:isbn/copies/:copyNo',
    bookCopyController.getCopy);

    app.post('/books/:isbn/copies',
    bookCopyController.createCopy);

app.put('/books/:isbn/copies/:copyNo',
    bookCopyController.updateCopy);

app.delete('/books/:isbn/copies/:copyNo',
    bookCopyController.deleteCopy);
app.put('/books/:isbn/copies/:copyNo/rent',
    bookCopyController.rentCopy);

app.put('/books/:isbn/copies/:copyNo/return',
    bookCopyController.returnCopy);

    app.post('/books/:isbn/copies', bookCopyController.createCopy);

app.listen(3000, () => {
    console.log('LAB 11 SERVER RUNNING');
    console.log(__filename);
    console.log('Listening on port 3000');
});