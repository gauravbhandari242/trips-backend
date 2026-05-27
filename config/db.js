// config/db.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Is line ko add karne se 'Trips' vs 'trips' wala error khatam ho jayega
      dbName: 'Trips', 
      family: 4,
      serverSelectionTimeoutMS: 5000
    });

    console.log(`🚀 WanderOn Database Online: ${conn.connection.host}`);
    console.log(`📂 Using Database: ${conn.connection.name}`); // Ye confirm karega ki kaunsa DB use ho raha hai
    
    return conn;
  } catch (error) {
    console.error(`❌ Connection Failed: ${error.message}`);
    // Server startup abort karne ke liye process.exit use karna behtar hai
    process.exit(1); 
  }
};

module.exports = connectDB;