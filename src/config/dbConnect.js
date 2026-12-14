import mongoose from "mongoose";

const connectDB = async () => {
  try {
    mongoose.connection.on("connected", () => {
      console.log("MongoDB connected");
    });

    mongoose.connection.on("error", (err) => {
      console.log("MongoDB error:", err);
    });

    await mongoose.connect(process.env.MONGO_URI);
  } catch (error) {
    console.log("DB connection failed:", error);
    throw error;
  }
};

export default connectDB;
