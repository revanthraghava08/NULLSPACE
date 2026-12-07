
import { Router } from "express";

import {
  createMeasurement,
  getMeasurementsBySensor,
  getMeasurementsByProject,
} from "./measurement.controller";

const router = Router();

router.post("/", createMeasurement);

router.get("/sensor/:sensorId", getMeasurementsBySensor);
router.get("/project/:projectId", getMeasurementsByProject);

export default router;
