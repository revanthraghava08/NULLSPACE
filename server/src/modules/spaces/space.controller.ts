import type { Request, Response } from "express";
import mongoose from "mongoose";

import Space from "../../models/Space.model";
import Project from "../../models/Project.model";
import Sensor from "../../models/Sensor.model";

import {
  createSpaceSchema,
  updateSpaceSchema,
} from "./space.validation";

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

// Verify project ownership
const verifyProjectOwnership = async (
  projectId: string,
  ownerId: string
) => {
  if (!mongoose.isValidObjectId(projectId)) {
    return false;
  }

  const project = await Project.findOne({
    _id: projectId,
    ownerId,
  });

  return Boolean(project);
};

// CREATE SPACE
export const createSpace = async (req: Request, res: Response) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  const validation = createSpaceSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid space data",
      errors: validation.error.issues,
    });
  }

  const { projectId, ...spaceData } = validation.data;

  const ownsProject = await verifyProjectOwnership(
    projectId,
    ownerId
  );

  if (!ownsProject) {
    return res.status(404).json({
      success: false,
      message: "Project not found",
    });
  }

  const space = await Space.create({
    projectId,
    ...spaceData,
  });

  return res.status(201).json({
    success: true,
    message: "Space created successfully",
    data: space,
  });
};

// GET ALL SPACES IN A PROJECT
export const getSpacesByProject = async (
  req: Request,
  res: Response
) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  const projectId = String(req.params.projectId);

  const ownsProject = await verifyProjectOwnership(
    projectId,
    ownerId
  );

  if (!ownsProject) {
    return res.status(404).json({
      success: false,
      message: "Project not found",
    });
  }

  const spaces = await Space.find({ projectId }).sort({
    "timestamps.createdAt": -1,
  });

  return res.status(200).json({
    success: true,
    count: spaces.length,
    data: spaces,
  });
};

// GET SINGLE SPACE
export const getSpaceById = async (
  req: Request,
  res: Response
) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid space ID",
    });
  }

  const space = await Space.findById(id);

  if (!space) {
    return res.status(404).json({
      success: false,
      message: "Space not found",
    });
  }

  const ownsProject = await verifyProjectOwnership(
    space.projectId.toString(),
    ownerId
  );

  if (!ownsProject) {
    return res.status(404).json({
      success: false,
      message: "Space not found",
    });
  }

  return res.status(200).json({
    success: true,
    data: space,
  });
};

// UPDATE SPACE
export const updateSpace = async (
  req: Request,
  res: Response
) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid space ID",
    });
  }

  const validation = updateSpaceSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid space data",
      errors: validation.error.issues,
    });
  }

  const existingSpace = await Space.findById(id);

  if (!existingSpace) {
    return res.status(404).json({
      success: false,
      message: "Space not found",
    });
  }

  const ownsProject = await verifyProjectOwnership(
    existingSpace.projectId.toString(),
    ownerId
  );

  if (!ownsProject) {
    return res.status(404).json({
      success: false,
      message: "Space not found",
    });
  }

  const space = await Space.findByIdAndUpdate(
    id,
    {
      $set: {
        ...validation.data,
        "timestamps.updatedAt": new Date(),
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  return res.status(200).json({
    success: true,
    message: "Space updated successfully",
    data: space,
  });
};

// DELETE SPACE
export const deleteSpace = async (
  req: Request,
  res: Response
) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid space ID",
    });
  }

  const space = await Space.findById(id);

  if (!space) {
    return res.status(404).json({
      success: false,
      message: "Space not found",
    });
  }

  const ownsProject = await verifyProjectOwnership(
    space.projectId.toString(),
    ownerId
  );

  if (!ownsProject) {
    return res.status(404).json({
      success: false,
      message: "Space not found",
    });
  }

  const sensorExists = await Sensor.exists({ spaceId: id });

  if (sensorExists) {
    return res.status(409).json({
      success: false,
      message: "Cannot delete a space containing sensors. Remove its sensors first.",
    });
  }

  await Space.findByIdAndDelete(id);

  return res.status(200).json({
    success: true,
    message: "Space deleted successfully",
  });
};