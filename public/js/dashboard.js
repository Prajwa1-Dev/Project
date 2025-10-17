const socket = io();

// Example for live ambulance tracking
// Replace with actual emergencyId
const emergencyId = '12345';

// Join emergency room
socket.emit('joinRoom', emergencyId);

// Listen for location updates
socket.on('locationUpdate', (data) => {
  console.log('Ambulance location:', data.lat, data.lng);
  // TODO: Update map marker here using Google Maps or Mapbox
});
