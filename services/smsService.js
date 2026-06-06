const sendSMS = (io, phoneNumber, message) => {
  console.log(`[SMS SERVICE] Sending SMS to ${phoneNumber}: ${message}`);
  
  // Emit to frontend to simulate the phone receiving it
  if (io) {
    io.emit('smsReceived', {
      from: 'SmartAgri',
      text: message,
      timestamp: new Date()
    });
  }
};

module.exports = { sendSMS };
