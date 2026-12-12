const express = require('express');
const path = require('path');
const app = express();

// বড় সাইজের বেস৬৪ (Base64) ইমেজ বা ভিডিও ডাটা রিসিভ করার জন্য লিমিট বাড়িয়ে দেওয়া হলো
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(path.join(__dirname)));

let db = {
    profile: {
        name: "Pavel's Collection",
        bio: "Official verified store for trendy & premium products."
    },
    categories: ["Gadgets", "Fashion", "Skincare"],
    products: [],
    visitors: [],
    orders: []
};

app.get('/api/database', (req, res) => res.json(db));

app.post('/api/track-visitor', (req, res) => {
    const { ip, country, time } = req.body;
    const userAgent = req.headers['user-agent'] || 'Unknown Device';
    if (!db.visitors.find(v => v.ip === ip) && ip) {
        db.visitors.unshift({ ip, country: country || 'Unknown', userAgent, time: time || new Date().toLocaleString() });
    }
    res.json({ success: true });
});

app.post('/api/orders', (req, res) => {
    const { productTitle, price, name, email, phone } = req.body;
    db.orders.unshift({ id: 'ord_' + Date.now(), productTitle, price, name, email, phone, time: new Date().toLocaleString() });
    res.json({ success: true });
});

// প্রোডাক্ট আপলোড (সরাসরি ফাইল ডাটা বা বেস৬৪ ফরম্যাট হ্যান্ডেল করবে)
app.post('/api/products', (req, res) => {
    const { title, media, type, category, price, currency, desc } = req.body;
    db.products.unshift({ 
        id: 'prod_' + Date.now(), 
        title, 
        media, // এটি এখন সরাসরি ফাইল থেকে কনভার্ট হওয়া ডাটা 
        type, 
        category: category || 'General', 
        price, 
        currency: currency || '৳', 
        desc, 
        date: new Date().toLocaleDateString() 
    });
    res.json({ success: true });
});

app.post('/api/categories', (req, res) => {
    const { category } = req.body;
    if (category && !db.categories.includes(category)) db.categories.push(category);
    res.json({ success: true, categories: db.categories });
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'admin.html')));

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
