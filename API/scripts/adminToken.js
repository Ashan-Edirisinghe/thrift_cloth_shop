// Temporary helper until Dev 1's login is merged.
// Prints a one-day admin token. It does not touch the database.
require('dotenv').config({ quiet: true });
const jwt = require('jsonwebtoken');
const { Types } = require('mongoose');

const token = jwt.sign({ id: String(new Types.ObjectId()), role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1d' });
console.log(`Paste this in the browser console at ${process.env.CLIENT_URL || 'http://localhost:5173'}, then refresh:\n`);
console.log(`localStorage.setItem('thrift_token', '${token}')`);
