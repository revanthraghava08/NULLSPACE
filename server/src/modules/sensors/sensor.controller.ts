import { z } from "zod";
import type { Request, Response } from "express";
import mongoose from "mongoose";

import { Sensor, Space, Project, Measurement } from "../../models";

import {
  createSensorSchema,
  updateSensorSchema,
} from "./sensor.validation";

const getRouteParam = (
  value: string | string[] | undefined
): string | null => {
  return typeof value === "string" ? value : null;
};

// Development-only owner helper.
// We will replace this with JWT authentication later.
const getDevelopmentOwnerId = (res: Response) => {
  const ownerId = process.env.DEV_OWNER_ID;

  if (!ownerId || !mongoose.Types.ObjectId.isValid(ownerId)) {
    res.status(500).json({
      success: false,
      message: "Development owner is not configured",
    });
    return null;
  }

  return ownerId;
};

// Check that the project belongs to the development owner.
const verifyProjectOwnership = async (
  projectId: string,
  ownerId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    return false;
  }

  return Boolean(
    await Project.findOne({
      _id: projectId,
      ownerId,
    })
  );
};

// Check that the sensor position is inside the room.
const isPositionInsideSpace = (
  position: { x: number; y: number; z: number },
  dimensions: { width: number; height: number; depth: number }
) => {
  return (
    position.x <= dimensions.width &&
    position.y <= dimensions.height &&
    position.z <= dimensions.depth
  );
};

// CREATE SENSOR
export const createSensor = async (
  req: Request,
  res: Response
) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  const result = createSensorSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid sensor data",
      errors: result.error.issues,
    });
  }

  const { projectId, spaceId, position } = result.data;

  const projectExists = await verifyProjectOwnership(
    projectId,
    ownerId
  );

  if (!projectExists) {
    return res.status(404).json({
      success: false,
      message: "Project not found",
    });
  }

  const space = await Space.findOne({
    _id: spaceId,
    projectId,
  });

  if (!space) {
    return res.status(404).json({
      success: false,
      message: "Space not found in this project",
    });
  }

  if (
  !space.dimensions ||
  !isPositionInsideSpace(position, space.dimensions)
) {
    return res.status(400).json({
      success: false,
      message: "Sensor position is outside the space dimensions",
    });
  }

  const sensor = await Sensor.create({
    ...result.data,
    status: "active",
  });

  return res.status(201).json({
    success: true,
    message: "Sensor created successfully",
    data: sensor,
  });
};

// GET SENSORS BY PROJECT
export const getSensorsByProject = async (
  req: Request,
  res: Response
) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  const projectId = getRouteParam(req.params.projectId);

  if (!projectId) {
    return res.status(400).json({
        success: false,
        message: "Invalid project ID",
    });
  }

  const projectExists = await verifyProjectOwnership(
    projectId,
    ownerId
  );

  if (!projectExists) {
    return res.status(404).json({
      success: false,
      message: "Project not found",
    });
  }

  const sensors = await Sensor.find({ projectId })
    .sort({ "timestamps.createdAt": -1 });

  return res.status(200).json({
    success: true,
    count: sensors.length,
    data: sensors,
  });
};

// GET SENSORS BY SPACE
export const getSensorsBySpace = async (
  req: Request,
  res: Response
) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  const spaceId = getRouteParam(req.params.spaceId);

  if (!spaceId) {
    return res.status(400).json({
        success: false,
        message: "Invalid space ID",
    });
  }

  if (!mongoose.Types.ObjectId.isValid(spaceId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid space ID",
    });
  }

  const space = await Space.findById(spaceId);

  if (!space) {
    return res.status(404).json({
      success: false,
      message: "Space not found",
    });
  }

  const projectExists = await verifyProjectOwnership(
    space.projectId.toString(),
    ownerId
  );

  if (!projectExists) {
    return res.status(404).json({
      success: false,
      message: "Space not found",
    });
  }

  const sensors = await Sensor.find({ spaceId })
    .sort({ "timestamps.createdAt": -1 });

  return res.status(200).json({
    success: true,
    count: sensors.length,
    data: sensors,
  });
};

// GET SENSOR BY ID
export const getSensorById = async (
  req: Request,
  res: Response
) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  const id = getRouteParam(req.params.id);

  if (!id) {
    return res.status(400).json({
        success: false,
        message: "Invalid sensor ID",
    });
  }

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid sensor ID",
    });
  }

  const sensor = await Sensor.findById(id);

  if (!sensor) {
    return res.status(404).json({
      success: false,
      message: "Sensor not found",
    });
  }

  const projectExists = await verifyProjectOwnership(
    sensor.projectId.toString(),
    ownerId
  );

  if (!projectExists) {
    return res.status(404).json({
      success: false,
      message: "Sensor not found",
    });
  }

  return res.status(200).json({
    success: true,
    data: sensor,
  });
};

// UPDATE SENSOR
export const updateSensor = async (
  req: Request,
  res: Response
) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  const id = getRouteParam(req.params.id);

  if (!id) {
    return res.status(400).json({
        success: false,
        message: "Invalid sensor ID",
    });
  }

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid sensor ID",
    });
  }

  const result = updateSensorSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid sensor update",
      errors: result.error.issues,
    });
  }

  const sensor = await Sensor.findById(id);

  if (!sensor) {
    return res.status(404).json({
      success: false,
      message: "Sensor not found",
    });
  }

  const projectExists = await verifyProjectOwnership(
    sensor.projectId.toString(),
    ownerId
  );

  if (!projectExists) {
    return res.status(404).json({
      success: false,
      message: "Sensor not found",
    });
  }

  // If position changes, verify it against the room dimensions.
  if (result.data.position) {
    const space = await Space.findById(sensor.spaceId);

    if (
  !space ||
  !space.dimensions ||
  !isPositionInsideSpace(result.data.position, space.dimensions)
) {
      return res.status(400).json({
        success: false,
        message: "Sensor position is outside the space dimensions",
      });
    }
  }

  Object.assign(sensor, result.data);
  sensor.set("timestamps.updatedAt", new Date());

  await sensor.save();

  return res.status(200).json({
    success: true,
    message: "Sensor updated successfully",
    data: sensor,
  });
};

// UPDATE SENSOR STATUS
export const updateSensorStatus = async (
  req: Request,
  res: Response
) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  const id = getRouteParam(req.params.id);

  if (!id) {
    return res.status(400).json({
        success: false,
        message: "Invalid sensor ID",
    });
  }

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid sensor ID",
    });
  }

  const statusSchema = z.object({
    status: z.enum(["active", "inactive", "maintenance"]),
  });

  const result = statusSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      errors: result.error.issues,
    });
  }

  const sensor = await Sensor.findById(id);

  if (!sensor) {
    return res.status(404).json({
      success: false,
      message: "Sensor not found",
    });
  }

  const projectExists = await verifyProjectOwnership(
    sensor.projectId.toString(),
    ownerId
  );

  if (!projectExists) {
    return res.status(404).json({
      success: false,
      message: "Sensor not found",
    });
  }

  sensor.status = result.data.status;
  sensor.set("timestamps.updatedAt", new Date());

  await sensor.save();

  return res.status(200).json({
    success: true,
    message: "Sensor status updated",
    data: sensor,
  });
};

// DELETE SENSOR
export const deleteSensor = async (
  req: Request,
  res: Response
) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  const id = getRouteParam(req.params.id);

  if (!id) {
    return res.status(400).json({
        success: false,
        message: "Invalid sensor ID",
    });
  }

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid sensor ID",
    });
  }

  const sensor = await Sensor.findById(id);

  if (!sensor) {
    return res.status(404).json({
      success: false,
      message: "Sensor not found",
    });
  }

  const projectExists = await verifyProjectOwnership(
    sensor.projectId.toString(),
    ownerId
  );

  if (!projectExists) {
    return res.status(404).json({
      success: false,
      message: "Sensor not found",
    });
  }

  // Delete the sensor's historical measurements too.
  await Measurement.deleteMany({ sensorId: id });
  await sensor.deleteOne();

  return res.status(200).json({
    success: true,
    message: "Sensor and its measurements deleted successfully",
  });
};
