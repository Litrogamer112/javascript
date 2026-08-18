const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Simple CORS headers so frontend and Postman can reach this API
app.use((req, res, next) => {
	res.header('Access-Control-Allow-Origin', '*');
	res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
	if (req.method === 'OPTIONS') {
		res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
		return res.sendStatus(200);
	}
	next();
});

// NOTE: static files will be served after API routes to avoid collisions

// In-memory donor store (simple, not persistent)
const donors = [];

// Add a donor
app.post('/donors', (req, res) => {
	const { name, bloodGroup, phone, city, lastDonationDate } = req.body;
	if (!name || !bloodGroup || !phone) {
		return res.status(400).json({ error: 'name, bloodGroup and phone are required' });
	}
	const donor = {
		id: Date.now(),
		name,
		bloodGroup,
		phone,
		city: city || '',
		lastDonationDate: lastDonationDate || null,
		createdAt: new Date()
	};
	donors.push(donor);
	res.status(201).json(donor);
});

// List all donors
app.get('/donors', (req, res) => {
	res.json(donors);
});

// Search donors by bloodGroup and/or city
app.get('/search', (req, res) => {
	const { bloodGroup, city } = req.query;
	let results = donors;
	if (bloodGroup) {
		results = results.filter(d => d.bloodGroup.toLowerCase() === bloodGroup.toLowerCase());
	}
	if (city) {
		results = results.filter(d => d.city && d.city.toLowerCase().includes(city.toLowerCase()));
	}
	res.json(results);
});

// Serve frontend files from project root (after API routes)
app.use(express.static(path.join(__dirname)));

// Fallback: if a route wasn't handled and it looks like an API call, return JSON 404
app.use((req, res, next) => {
	if (req.path.startsWith('/donors') || req.path.startsWith('/search') || req.path.startsWith('/api')) {
		return res.status(404).json({ error: 'Not Found' });
	}
	next();
});

// Error handler (return JSON for API routes)
app.use((err, req, res, next) => {
	console.error(err);
	if (req.path.startsWith('/donors') || req.path.startsWith('/search') || req.path.startsWith('/api')) {
		return res.status(500).json({ error: 'Internal Server Error' });
	}
	res.status(500).send('Internal Server Error');
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

