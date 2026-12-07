// Express app setup
import express from "express";
import cors from "cors";
import helmet from "helmet";
import projectRoutes from "./modules/projects/project.routes";
import spaceRoutes from "./modules/spaces/space.routes";
import sensorRoutes from "./modules/sensors/sensor.routes";
import measurementRoutes from "./modules/measurements/measurement.routes";
import alertRoutes from "./modules/alert/alert.routes";

const app = express();

app.use(helmet());

app.use(
cors({
origin: process.env.CLIENT_URL || "http://localhost:5173",
credentials: true,
})
);

app.use(express.json());
app.use("/api/projects", projectRoutes);
app.use("/api/spaces", spaceRoutes);
app.use("/api/sensors", sensorRoutes);
app.use("/api/measurements", measurementRoutes);
app.use("/api/alerts", alertRoutes);

app.get("/api/health", (_req, res) => {
res.status(200).json({
success: true,
message: "NULLSPACE API is operational",
service: "NULLSPACE Backend",
timestamp: new Date().toISOString(),
});
});

import {
  createProjectSchema,
  createSensorSchema,
} from "@nullspace/shared";

app.post("/api/test/shared-validation", (req, res) => {
  const result = createProjectSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid project data",
      errors: result.error.issues,
    });
  }

  return res.status(200).json({
    success: true,
    message: "Shared validation is working",
    data: result.data,
  });
});

app.post("/api/test/sensor-validation", (req, res) => {
  const result = createSensorSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      errors: result.error.issues,
    });
  }

  return res.status(200).json({
    success: true,
    data: result.data,
  });
});

export default app;