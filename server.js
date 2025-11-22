const express = require('express');
const admin = require('firebase-admin');
const cors = require('cors');

const app = express();
app.use(cors());

// Firebase initialiseren
admin.initializeApp({
  credential: admin.credential.cert('./firebase-credentials.json')
});
const db = admin.firestore();

// API endpoint: /api/price/1000
app.get('/api/price/:postcode', async (req, res) => {
  try {
    const pc = parseInt(req.params.postcode);
    const snap = await db.collection('Properties')
      .where('Postcode', '==', pc)
      .get();

    if (snap.empty) {
      return res.json({ postcode: pc, avgPrice: null, count: 0 });
    }

    const prices = snap.docs.map(doc => doc.data().Price);
    const avg = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);

    res.json({ postcode: pc, avgPrice: avg, count: prices.length });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Flipsmart API draait op poort ${PORT}`);
  console.log(`Test: http://localhost:${PORT}/api/price/1000`);
});
