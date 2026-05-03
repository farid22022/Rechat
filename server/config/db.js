import mongoose from "mongoose";
import dns from "node:dns";

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/messenger_clone";
    if (uri.startsWith("mongodb+srv://") && process.env.MONGODB_DNS_SERVERS) {
      dns.setServers(process.env.MONGODB_DNS_SERVERS.split(",").map((server) => server.trim()).filter(Boolean));
    }
    const connection = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${connection.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    if (error.message.includes("bad auth")) {
      console.error("Atlas rejected the database username/password. Reset the Atlas database user's password, save the user, then update server/.env.");
    } else if (error.message.includes("querySrv")) {
      console.error("Node could not resolve the Atlas SRV record. Try MONGODB_DNS_SERVERS=8.8.8.8,1.1.1.1 in server/.env.");
    } else if (error.message.includes("IP") || error.message.includes("whitelist")) {
      console.error("Atlas may be blocking your IP. Add your current IP under Atlas Network Access.");
    }
    console.error("For local MongoDB, use: MONGODB_URI=mongodb://127.0.0.1:27017/messenger_clone");
    process.exit(1);
  }
};

export default connectDB;
