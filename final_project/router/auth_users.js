const express = require('express');
const jwt = require('jsonwebtoken');
let books = require('./booksdb.js');
const regd_users = express.Router();

let users = [];

const isValid = (username) => {
    // Mengembalikan true jika username sudah terdaftar
    return users.some((user) => user.username === username);
};

const authenticatedUser = (username, password) => {
    // Mengembalikan true jika username dan password cocok dengan data di users
    return users.some(
        (user) => user.username === username && user.password === password,
    );
};

// Task 7: Only registered users can login
// Di-mount di "/customer", sehingga path "/login" menjadi "/customer/login"
regd_users.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res
            .status(400)
            .json({ message: 'Username and password are required' });
    }

    if (authenticatedUser(username, password)) {
        const accessToken = jwt.sign({ username }, 'access', {
            expiresIn: '1h',
        });

        req.session.authorization = {
            accessToken,
            username,
        };

        return res.status(200).json({
            message: 'User successfully logged in',
            accessToken,
        });
    } else {
        return res
            .status(401)
            .json({ message: 'Invalid Login. Check username and password' });
    }
});

// Task 8: Add or modify a book review
// Di-mount di "/customer", sehingga path "/auth/review/:isbn" menjadi "/customer/auth/review/:isbn"
regd_users.put('/auth/review/:isbn', (req, res) => {
    const isbn = req.params.isbn;
    const review = req.query.review;
    const username = req.session.authorization?.username;

    if (!username) {
        return res.status(401).json({ message: 'User not logged in' });
    }

    if (!books[isbn]) {
        return res
            .status(404)
            .json({ message: 'Book not found for the given ISBN' });
    }

    if (!review) {
        return res
            .status(400)
            .json({ message: 'Review query parameter is required' });
    }

    // Simpan atau perbarui review milik user yang sedang login di bawah ISBN tersebut
    books[isbn].reviews[username] = review;

    return res.status(200).json({
        message: `Review for ISBN ${isbn} added/updated by ${username}`,
        reviews: books[isbn].reviews,
    });
});

// Task 9: Delete a book review
// Di-mount di "/customer", sehingga path "/auth/review/:isbn" menjadi "/customer/auth/review/:isbn"
regd_users.delete('/auth/review/:isbn', (req, res) => {
    const isbn = req.params.isbn;
    const username = req.session.authorization?.username;

    if (!username) {
        return res.status(401).json({ message: 'User not logged in' });
    }

    if (!books[isbn]) {
        return res
            .status(404)
            .json({ message: 'Book not found for the given ISBN' });
    }

    if (books[isbn].reviews[username]) {
        delete books[isbn].reviews[username];
        return res.status(200).json({
            message: `Review by ${username} for ISBN ${isbn} deleted`,
            reviews: books[isbn].reviews,
        });
    }

    return res.status(404).json({
        message: `No review found for user ${username} on ISBN ${isbn}`,
    });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
