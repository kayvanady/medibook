import mongoose from "mongoose";

const connectDb = async () => {
  try {
    if (mongoose.connections[0].readyState) {
      return true;
    }
    await mongoose.connect(process.env.MONGO_URL);
    return true;
  } catch (err) {
    console.log(err.message);
  }
};
export default connectDb;
