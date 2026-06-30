import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/volunteer');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    console.error('--------------------------------------------------');
    console.error('WARNING: Could not connect to MongoDB database.');
    console.error('Please ensure MongoDB is running locally, or configure MONGODB_URI in your backend/.env file.');
    console.error('You can set up a free MongoDB database at https://www.mongodb.com/cloud/atlas');
    console.error('--------------------------------------------------');
    process.exit(1);
  }
};

export default connectDB;
