import mongoose, { type ConnectOptions } from "mongoose";
import { config } from "./app";
import { logger } from "../helpers/logger";

// Database connection state
let isConnected = false;
let eventListenersSetup = false;

// Database connection options
const getConnectionOptions = (): ConnectOptions => ({
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
});

// Setup database event listeners
const setupEventListeners = (): void => {
  if (eventListenersSetup) return;

  mongoose.connection.on("error", (error) => {
    logger.error("MongoDB connection error", { error });
    isConnected = false;
  });

  mongoose.connection.on("disconnected", () => {
    logger.info("MongoDB disconnected");
    isConnected = false;
  });

  mongoose.connection.on("reconnected", () => {
    logger.info("MongoDB reconnected");
    isConnected = true;
  });

  eventListenersSetup = true;
};

// Connect to MongoDB database
export const connect = async (): Promise<void> => {
  if (isConnected) {
    logger.info("Database already connected");
    return;
  }

  try {
    const mongoUri = config.mongodb;
    const options = getConnectionOptions();

    setupEventListeners();

    await mongoose.connect(mongoUri, options);

    isConnected = true;
    logger.info("Connected to MongoDB", {
      uri: mongoUri.replace(/\/\/[^:]+:[^@]+@/, "//***:***@"), // Mask credentials in logs
    });
  } catch (error) {
    logger.error("Failed to connect to MongoDB", { error });
    isConnected = false;
    throw error;
  }
};

// Disconnect from MongoDB database
export const disconnect = async (): Promise<void> => {
  if (!isConnected) {
    return;
  }

  try {
    await mongoose.disconnect();
    isConnected = false;
    logger.info("Disconnected from MongoDB");
  } catch (error) {
    logger.error("Error disconnecting from MongoDB", { error });
    throw error;
  }
};

// Get current database connection status
export const getConnectionStatus = (): boolean => isConnected;

// Reset connection state (for testing)
export const resetConnectionState = (): void => {
  isConnected = false;
  eventListenersSetup = false;
};
