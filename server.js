const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/agriConnect', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log('Connected to MongoDB'))
  .catch(err => console.log('MongoDB connection error:', err));

// Define Mongoose schema for request data
const requestSchema = new mongoose.Schema({
  farmerId: { type: String, required: true },
  expertId: { type: String }, // Optional (assign later)
  username: { type: String, required: true }, // From form
  email: { type: String, required: true },    // From form
  phone: { type: String, required: true },    // From form
  address: { type: String, required: true },  // From form
  issueDescription: { type: String, required: true },
  status: { type: String, default: 'pending' },
  createdAt: { type: Date, default: Date.now },
});

const CallRequest = mongoose.model('CallRequest', requestSchema);

// Listen for incoming connection
io.on('connection', (socket) => {
  console.log('A user connected');

  // Listen for new call requests from the frontend
  socket.on('new-call-request', async (requestData) => {
    const callRequest = new CallRequest(requestData);
    await callRequest.save();
    console.log('New call request:', requestData);

    // Notify experts about the new request
    io.emit('new-call-request-notification', callRequest);
  });

  // Listen for expert's response (accept/reject)
  socket.on('expert-response', async (responseData) => {
    const { requestId, status } = responseData;
    const updatedRequest = await CallRequest.findByIdAndUpdate(
      requestId,
      { status },
      { new: true }
    );
    io.emit('update-call-status', updatedRequest);
  });

  // Disconnect handler
  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

// Serve static files (if necessary)
app.use(express.static('public'));

server.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
