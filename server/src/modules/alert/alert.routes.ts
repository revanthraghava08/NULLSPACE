import { Router } from "express";

import {
  getAlertsByProject,
  getAlertsBySpace,
  getAlertById,
  acknowledgeAlertController,
} from "./alert.controller";

const router = Router();

router.get("/project/:projectId", getAlertsByProject);
router.get("/space/:spaceId", getAlertsBySpace);

router.patch(
  "/:alertId/acknowledge",
  acknowledgeAlertController
);

router.get("/:alertId", getAlertById);

export default router;