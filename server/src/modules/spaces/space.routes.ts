import { Router } from "express";

import {
  createSpace,
  getSpacesByProject,
  getSpaceById,
  updateSpace,
  deleteSpace,
} from "./space.controller";

const router = Router();

router.post("/", createSpace);
router.get("/project/:projectId", getSpacesByProject);
router.get("/:id", getSpaceById);
router.patch("/:id", updateSpace);
router.delete("/:id", deleteSpace);

export default router;