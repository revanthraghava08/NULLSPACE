
import { io, type Socket } from "socket.io-client";

const SOCKET_URL =
  import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, "") ||
  "http://localhost:5000";

let socket: Socket | null = null;

export const connectSocket = (): Socket => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ["websocket", "polling"],
      autoConnect: false,
    });
  }

  if (!socket.connected) {
    socket.connect();
  }

  return socket;
};

export const joinProjectRoom = (projectId: string) => {
  const activeSocket = connectSocket();

  if (activeSocket.connected) {
    activeSocket.emit("join-project", projectId);
    return;
  }

  activeSocket.once("connect", () => {
    activeSocket.emit("join-project", projectId);
  });
};

export const leaveProjectRoom = (projectId: string) => {
  if (socket?.connected) {
    socket.emit("leave-project", projectId);
  }
};

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
};

export const getSocket = () => socket;
