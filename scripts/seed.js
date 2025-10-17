const mongoose = require('mongoose');
require('dotenv').config();

const Ambulance = require('../models/Ambulance');
const Hospital = require('../models/Hospital');

const ambulances = [
  {
    driverName: 'Vikki',
    vehicleNumber: 'KA-23-A-1001',
    status: 'Available', // This one is ready for dispatch
    currentLocation: {
      type: 'Point',
      coordinates: [74.58, 16.42] // Longitude, Latitude for Chikodi town center
    }
  },
  {
    driverName: 'Tukky',
    vehicleNumber: 'KA-23-A-1002',
    status: 'Offline', // This one is not available
    currentLocation: {
      type: 'Point',
      coordinates: [74.60, 16.44] // Location near Chikodi bus stand
    }
  }
];

const hospitals = [
  {
    name: 'Omkar Hospital, Chikodi',
    // address: 'Belgaum Road, Chikodi, Karnataka 591201',
    address: 'Belgaum naka, nipani, Karnataka 591222',
    contactNumber: '083382-72345',
    bedAvailability: 'Accepting',
    location: {
      type: 'Point',
      // coordinates: [74.595, 16.432] // Approx. Longitude, Latitude
      coordinates: [74.3786, 16.4042] // [Longitude, Latitude]
    }
  },
  {
    name: 'Prajwal Hospital, Belagavi',
    address: 'Nehru Nagar, Belagavi, Karnataka 590010',
    contactNumber: '083124-73777',
    bedAvailability: 'Accepting',
    location: {
      type: 'Point',
      coordinates: [74.516, 15.861] // Approx. Longitude, Latitude
    }
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Database connected for seeding...');

    // Clear existing data
    await Ambulance.deleteMany({});
    await Hospital.deleteMany({});
    console.log('Cleared existing data.');

    // Insert new data
    await Ambulance.insertMany(ambulances);
    await Hospital.insertMany(hospitals);
    console.log('✅ Sample data has been successfully seeded!');

  } catch (error) {
    console.error('Error seeding the database:', error);
  } finally {
    // Close the connection
    await mongoose.connection.close();
    console.log('Database connection closed.');
  }
};

seedDatabase();