
import { Router } from "express";

import {
  createSensor,
  getSensorsByProject,
  getSensorsBySpace,
  getSensorById,
  updateSensor,
  updateSensorStatus,
  deleteSensor,
} from "./sensor.controller";

const router = Router();

router.post("/", createSensor);

router.get("/project/:projectId", getSensorsByProject);
router.get("/space/:spaceId", getSensorsBySpace);

router.patch("/:id/status", updateSensorStatus);
router.get("/:id", getSensorById);
router.patch("/:id", updateSensor);
router.delete("/:id", deleteSensor);

export default router;
