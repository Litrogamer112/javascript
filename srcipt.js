const apiBase = window.location.origin || 'http://localhost:3000';

const donorForm = document.getElementById('donorForm');
const registerMsg = document.getElementById('registerMsg');
const results = document.getElementById('results');
const searchBtn = document.getElementById('searchBtn');

donorForm.addEventListener('submit', async (e) => {
	e.preventDefault();
	registerMsg.textContent = '';
	const payload = {
		name: document.getElementById('name').value.trim(),
		bloodGroup: document.getElementById('bloodGroup').value.trim(),
		phone: document.getElementById('phone').value.trim(),
		city: document.getElementById('city').value.trim(),
		lastDonationDate: document.getElementById('lastDonationDate').value || null
	};
	try {
		const res = await fetch(`${apiBase}/donors`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(payload)
		});
		const data = await res.json();
		if (!res.ok) throw new Error(data.error || 'Failed');
		registerMsg.textContent = 'Registered successfully.';
		donorForm.reset();
	} catch (err) {
		registerMsg.textContent = 'Error: ' + err.message;
		registerMsg.style.color = 'crimson';
	}
});

searchBtn.addEventListener('click', async () => {
	const bloodGroup = document.getElementById('searchGroup').value.trim();
	const city = document.getElementById('searchCity').value.trim();
	const params = new URLSearchParams();
	if (bloodGroup) params.append('bloodGroup', bloodGroup);
	if (city) params.append('city', city);
	try {
		results.innerHTML = 'Searching...';
		const res = await fetch(`${apiBase}/search?${params.toString()}`);
		const list = await res.json();
		if (!Array.isArray(list)) throw new Error('Invalid response');
		if (list.length === 0) {
			results.innerHTML = '<div class="muted">No donors found.</div>';
			return;
		}
		results.innerHTML = list.map(d => `\n      <div class="donor">\n        <strong>${d.name} — ${d.bloodGroup}</strong>\n        <div class="muted">${d.city || ''} • ${d.phone}</div>\n      </div>\n    `).join('');
	} catch (err) {
		results.innerHTML = '<div style="color:crimson">Error: '+err.message+'</div>';
	}
});
