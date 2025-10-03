const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const CallRequest = require('./models/CallRequest'); // Import the schema from models

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/agriConnect', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => {
    console.log('Connected to MongoDB');
    importData();
  })
  .catch((err) => console.log('MongoDB connection error:', err));

// Function to import data
const importData = async () => {
  try {
    const filePath = path.join(__dirname, 'sample-callrequests.json');
    const jsonData = JSON.parse(fs.readFileSync(filePath, 'utf8'));

    // Insert each document into MongoDB
    await CallRequest.insertMany(jsonData);
    console.log('Data successfully imported!');

    mongoose.connection.close(); // Close connection after inserting data
  } catch (error) {
    console.error('Error importing data:', error);
    mongoose.connection.close();
  }
};
