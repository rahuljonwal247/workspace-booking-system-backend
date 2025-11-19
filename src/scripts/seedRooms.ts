import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Room from '../models/Room';

dotenv.config();

const rooms = [
  {
    roomId: '101',
    name: 'Cabin 1',
    baseHourlyRate: 300,
    capacity: 4,
  },
  {
    roomId: '102',
    name: 'Conference Room A',
    baseHourlyRate: 500,
    capacity: 10,
  },
  {
    roomId: '103',
    name: 'Executive Suite',
    baseHourlyRate: 800,
    capacity: 6,
  },
  {
    roomId: '104',
    name: 'Collaboration Hub',
    baseHourlyRate: 400,
    capacity: 8,
  },
  {
    roomId: '105',
    name: 'Quiet Room',
    baseHourlyRate: 250,
    capacity: 2,
  },
];

const seedRooms = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/workspace_booking';
    await mongoose.connect(mongoUri);
    
    console.log('Connected to MongoDB');

    // Clear existing rooms
    await Room.deleteMany({});
    console.log('Cleared existing rooms');

    // Insert new rooms
    await Room.insertMany(rooms);
    console.log(`✅ Seeded ${rooms.length} rooms successfully`);

    // Display seeded rooms
    const seededRooms = await Room.find();
    console.log('\nSeeded Rooms:');
    seededRooms.forEach(room => {
      console.log(`- ${room.name} (${room.roomId}): ₹${room.baseHourlyRate}/hr, Capacity: ${room.capacity}`);
    });

    await mongoose.connection.close();
    console.log('\n✅ Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding rooms:', error);
    process.exit(1);
  }
};

seedRooms();