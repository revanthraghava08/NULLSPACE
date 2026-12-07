
import dns from "node:dns";
import "dotenv/config";
import { createServer } from "node:http";

import app from "./app";
import connectDB from "./config/database";
import { initializeSocket } from "./socket/socket";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const PORT = Number(process.env.PORT) || 5000;

const httpServer = createServer(app);

initializeSocket(httpServer);

const startServer = async () => {
  try {
    await connectDB();

    httpServer.listen(PORT, () => {
      console.log(`NULLSPACE server running on port ${PORT}`);
      console.log("Socket.IO initialized successfully");
    });
  } catch (error) {
    console.error("Failed to start NULLSPACE server:", error);
    process.exit(1);
  }
};

startServer();
