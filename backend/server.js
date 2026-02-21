const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const itineraryRoutes = require('./routes/itinerary');

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/generate-itinerary', itineraryRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
