import { Router } from "express";
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  archiveProject,
} from "./project.controller";

const router = Router();

router.post("/", createProject);
router.get("/", getProjects);
router.get("/:id", getProjectById);
router.patch("/:id", updateProject);
router.patch("/:id/archive", archiveProject);

export default router;