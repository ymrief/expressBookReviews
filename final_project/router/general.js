const express = require('express');
const axios = require('axios');
let books = require('./booksdb.js');
let isValid = require('./auth_users.js').isValid;
let users = require('./auth_users.js').users;
const public_users = express.Router();

const BASE_URL = 'http://localhost:5000';

// Helper Promise untuk mengambil seluruh daftar buku
const getBooksAsync = () => {
    return new Promise((resolve, reject) => {
        if (books) {
            resolve(books);
        } else {
            reject(new Error('Books database is unavailable'));
        }
    });
};

// Task 6: Register a new user
public_users.post('/register', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res
            .status(400)
            .json({ message: 'Username and password are required' });
    }

    const doesExist = users.some((user) => user.username === username);
    if (doesExist) {
        return res.status(409).json({ message: 'Username already exists' });
    }

    users.push({ username, password });
    return res
        .status(201)
        .json({ message: 'User successfully registered. Now you can login' });
});

// Task 10: Get the book list available in the shop using async-await & Axios
public_users.get('/', async function (req, res) {
    try {
        const allBooks = await getBooksAsync();
        // Contoh pemanggilan Axios ke endpoint internal/eksternal jika tersedia
        if (req.query.source === 'axios') {
            const response = await axios.get(`${BASE_URL}/books-data`);
            return res
                .status(200)
                .send(JSON.stringify({ books: response.data }, null, 4));
        }
        return res
            .status(200)
            .send(JSON.stringify({ books: allBooks }, null, 4));
    } catch (error) {
        return res
            .status(500)
            .json({ message: 'Error fetching books', error: error.message });
    }
});

// Task 11: Get book details based on ISBN using Promise / async-await
public_users.get('/isbn/:isbn', async function (req, res) {
    const isbn = req.params.isbn;

    try {
        const book = await new Promise((resolve, reject) => {
            getBooksAsync()
                .then((allBooks) => {
                    if (allBooks[isbn]) {
                        resolve(allBooks[isbn]);
                    } else {
                        reject({
                            status: 404,
                            message: 'Book not found for the given ISBN',
                        });
                    }
                })
                .catch((err) => reject({ status: 500, message: err.message }));
        });

        return res.status(200).json(book);
    } catch (error) {
        return res
            .status(error.status || 500)
            .json({ message: error.message || 'Error fetching book by ISBN' });
    }
});

// Task 12: Get book details based on author using async-await
public_users.get('/author/:author', async function (req, res) {
    const author = req.params.author;

    try {
        const allBooks = await getBooksAsync();
        const matchingBooks = {};

        Object.keys(allBooks).forEach((key) => {
            if (allBooks[key].author === author) {
                matchingBooks[key] = allBooks[key];
            }
        });

        if (Object.keys(matchingBooks).length > 0) {
            return res.status(200).json({ booksbyauthor: matchingBooks });
        }
        return res
            .status(404)
            .json({ message: 'No books found for the given author' });
    } catch (error) {
        return res
            .status(500)
            .json({
                message: 'Error fetching books by author',
                error: error.message,
            });
    }
});

// Task 13: Get all books based on title using async-await
public_users.get('/title/:title', async function (req, res) {
    const title = req.params.title;

    try {
        const allBooks = await getBooksAsync();
        const matchingBooks = {};

        Object.keys(allBooks).forEach((key) => {
            if (allBooks[key].title === title) {
                matchingBooks[key] = allBooks[key];
            }
        });

        if (Object.keys(matchingBooks).length > 0) {
            return res.status(200).json({ booksbytitle: matchingBooks });
        }
        return res
            .status(404)
            .json({ message: 'No books found for the given title' });
    } catch (error) {
        return res
            .status(500)
            .json({
                message: 'Error fetching books by title',
                error: error.message,
            });
    }
});

// Task 5: Get book review
public_users.get('/review/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    if (books[isbn]) {
        return res.status(200).json(books[isbn].reviews);
    }
    return res
        .status(404)
        .json({ message: 'Book not found for the given ISBN' });
});

module.exports.general = public_users;
