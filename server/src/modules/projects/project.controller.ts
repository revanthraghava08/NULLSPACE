import type { Request, Response } from "express";
import mongoose from "mongoose";
import Project from "../../models/Project.model";
import {
  createProjectSchema,
} from "./project.validation";
import { updateProjectSchema } from "./project.validation";

const getDevelopmentOwnerId = (res: Response) => {
  const ownerId = process.env.DEV_OWNER_ID;

  if (!ownerId || !mongoose.isValidObjectId(ownerId)) {
    res.status(500).json({
      success: false,
      message: "Valid DEV_OWNER_ID is not configured",
    });
    return null;
  }

  return ownerId;
};

// CREATE PROJECT
export const createProject = async (req: Request, res: Response) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  const validation = createProjectSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid project data",
      errors: validation.error.issues,
    });
  }

  const project = await Project.create({
    ...validation.data,
    ownerId,
  });

  return res.status(201).json({
    success: true,
    message: "Project created successfully",
    data: project,
  });
};

// GET ALL PROJECTS
export const getProjects = async (_req: Request, res: Response) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  const projects = await Project.find({ ownerId })
    .sort({ "timestamps.createdAt": -1 });

  return res.status(200).json({
    success: true,
    count: projects.length,
    data: projects,
  });
};

// GET SINGLE PROJECT
export const getProjectById = async (req: Request, res: Response) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid project ID",
    });
  }

  const project = await Project.findOne({
    _id: req.params.id,
    ownerId,
  });

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found",
    });
  }

  return res.status(200).json({
    success: true,
    data: project,
  });
};

// UPDATE PROJECT
export const updateProject = async (req: Request, res: Response) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid project ID",
    });
  }

  const validation = updateProjectSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid project data",
      errors: validation.error.issues,
    });
  }

  const project = await Project.findOneAndUpdate(
    { _id: req.params.id, ownerId },
    {
      $set: {
        ...validation.data,
        "timestamps.updatedAt": new Date(),
      },
    },
    { returnDocument: "after", runValidators: true }
  );

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Project updated successfully",
    data: project,
  });
};

// ARCHIVE PROJECT
export const archiveProject = async (req: Request, res: Response) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid project ID",
    });
  }

  const project = await Project.findOneAndUpdate(
    { _id: req.params.id, ownerId },
    {
      $set: {
        status: "archived",
        "timestamps.updatedAt": new Date(),
      },
    },
    { returnDocument: "after" }
  );

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Project archived successfully",
    data: project,
  });
};