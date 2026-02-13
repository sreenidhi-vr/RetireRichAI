const cors = require('cors');

const corsOptions = {
  origin: 'https://retirerich.com', // Replace with your actual domain
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  credentials: true, // Allow cookies and authorization headers
  optionsSuccessStatus: 204,
};

module.exports = cors(corsOptions);
