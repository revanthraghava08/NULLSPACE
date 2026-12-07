
import type { Request, Response } from "express";
import mongoose from "mongoose";

import {
  Measurement,
  Sensor,
  Project,
} from "../../models";

import { measurementInputSchema } from "./measurement.validation";
import { evaluateSensorReading } from "../../services/alert-detection.service";

const getRouteParam = (
  value: string | string[] | undefined
): string | null => {
  return typeof value === "string" ? value : null;
};

const getDevelopmentOwnerId = (res: Response): string | null => {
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

const verifyProjectOwnership = async (
  projectId: string,
  ownerId: string
): Promise<boolean> => {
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

// Convert a limit query parameter into a safe integer.

const getMeasurementLimit = (value: unknown): number => {
  if (typeof value !== "string") return 100;

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1) {
    return 100;
  }

  return Math.min(parsed, 500);
};


// CREATE MEASUREMENT
export const createMeasurement = async (
  req: Request,
  res: Response
) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  const result = measurementInputSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid measurement data",
      errors: result.error.issues,
    });
  }

  const { sensorId, value, recordedAt } = result.data;

  if (!mongoose.Types.ObjectId.isValid(sensorId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid sensor ID",
    });
  }

  const sensor = await Sensor.findById(sensorId);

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

  if (sensor.status !== "active") {
    return res.status(409).json({
      success: false,
      message: "Cannot record measurements for an inactive or maintenance sensor",
    });
  }

  const measurement = await Measurement.create({
    sensorId: sensor._id,
    projectId: sensor.projectId,
    spaceId: sensor.spaceId,
    value,
    unit: sensor.unit,
    recordedAt: recordedAt ? new Date(recordedAt) : new Date(),
  });
  try {
  await evaluateSensorReading({
    sensorId: sensor._id.toString(),
    projectId: sensor.projectId.toString(),
    spaceId: sensor.spaceId.toString(),
    sensorName: sensor.name,
    sensorType: sensor.type,
    unit: sensor.unit,
    value,
    recordedAt: measurement.recordedAt,
  });
} catch (error) {
  console.error("Alert detection failed:", error);
}

  return res.status(201).json({
    success: true,
    message: "Measurement recorded successfully",
    data: measurement,
  });
};

// GET MEASUREMENTS BY SENSOR
export const getMeasurementsBySensor = async (
  req: Request,
  res: Response
) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  const sensorId = getRouteParam(req.params.sensorId);

  if (!sensorId || !mongoose.Types.ObjectId.isValid(sensorId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid sensor ID",
    });
  }

  const sensor = await Sensor.findById(sensorId);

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

  const limit = getMeasurementLimit(req.query.limit);

  const measurements = await Measurement.find({ sensorId })
    .sort({ recordedAt: -1 })
    .limit(limit);

  return res.status(200).json({
    success: true,
    count: measurements.length,
    limit,
    data: measurements,
  });
};

// GET MEASUREMENTS BY PROJECT
export const getMeasurementsByProject = async (
  req: Request,
  res: Response
) => {
  const ownerId = getDevelopmentOwnerId(res);
  if (!ownerId) return;

  const projectId = getRouteParam(req.params.projectId);

  if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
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

  const limit = getMeasurementLimit(req.query.limit);

  const measurements = await Measurement.find({ projectId })
    .sort({ recordedAt: -1 })
    .limit(limit);

  return res.status(200).json({
    success: true,
    count: measurements.length,
    limit,
    data: measurements,
  });
};
