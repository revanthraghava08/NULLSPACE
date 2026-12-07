
import { Server } from "socket.io";
import type { Server as HttpServer } from "node:http";
import mongoose from "mongoose";

let io: Server | null = null;

export const initializeSocket = (httpServer: HttpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.on("join-project", (projectId: string) => {
      if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return;
      }

      socket.join(`project:${projectId}`);
    });

    socket.on("leave-project", (projectId: string) => {
      if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return;
      }

      socket.leave(`project:${projectId}`);
    });

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const emitProjectAlert = (
  projectId: string,
  alert: unknown
) => {
  if (!io) {
    console.warn("Socket.IO is not initialized");
    return;
  }

  io.to(`project:${projectId}`).emit("alert:updated", alert);
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }

  return io;
};
