import mongoose from "mongoose";
const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is not configured");
  }

  const options = process.env.DB_NAME
    ? { dbName: process.env.DB_NAME }
    : {};

  await mongoose.connect(uri, options);
  console.log("MongoDB connected successfully");
};

export default connectDB;