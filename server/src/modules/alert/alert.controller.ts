import type { Request, Response } from "express";
import mongoose from "mongoose";

import { Alert, Project, Space } from "../../models";
import { acknowledgeAlert } from "../../services/alert.service";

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

const getPagination = (query: Request["query"]) => {
  const pageValue = Number(query.page);
  const limitValue = Number(query.limit);

  const page =
    Number.isInteger(pageValue) && pageValue > 0
      ? pageValue
      : 1;

  const limit =
    Number.isInteger(limitValue) && limitValue > 0
      ? Math.min(limitValue, 100)
      : 20;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

// GET ALERTS BY PROJECT
export const getAlertsByProject = async (
  req: Request,
  res: Response
) => {
  try {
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

    const { page, limit, skip } = getPagination(req.query);

    const filter: Record<string, unknown> = { projectId };

    const { status, severity } = req.query;

    const allowedStatuses = [
      "active",
      "acknowledged",
      "resolved",
    ];

    const allowedSeverities = [
      "info",
      "warning",
      "critical",
    ];

    if (typeof status === "string") {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid alert status",
        });
      }

      filter.status = status;
    }

    if (typeof severity === "string") {
      if (!allowedSeverities.includes(severity)) {
        return res.status(400).json({
          success: false,
          message: "Invalid alert severity",
        });
      }

      filter.severity = severity;
    }

    const [alerts, total] = await Promise.all([
      Alert.find(filter)
        .sort({ triggeredAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Alert.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: alerts.length,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      data: alerts,
    });
  } catch (error) {
    console.error("Get project alerts error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve project alerts",
    });
  }
};

// GET ALERTS BY SPACE
export const getAlertsBySpace = async (
  req: Request,
  res: Response
) => {
  try {
    const ownerId = getDevelopmentOwnerId(res);
    if (!ownerId) return;

    const spaceId = getRouteParam(req.params.spaceId);

    if (!spaceId || !mongoose.Types.ObjectId.isValid(spaceId)) {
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

    const { page, limit, skip } = getPagination(req.query);

    const filter: Record<string, unknown> = { spaceId };

    const { status, severity } = req.query;

    if (typeof status === "string") {
      if (!["active", "acknowledged", "resolved"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid alert status",
        });
      }

      filter.status = status;
    }

    if (typeof severity === "string") {
      if (!["info", "warning", "critical"].includes(severity)) {
        return res.status(400).json({
          success: false,
          message: "Invalid alert severity",
        });
      }

      filter.severity = severity;
    }

    const [alerts, total] = await Promise.all([
      Alert.find(filter)
        .sort({ triggeredAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Alert.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: alerts.length,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      data: alerts,
    });
  } catch (error) {
    console.error("Get space alerts error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve space alerts",
    });
  }
};

// GET ONE ALERT
export const getAlertById = async (
  req: Request,
  res: Response
) => {
  try {
    const ownerId = getDevelopmentOwnerId(res);
    if (!ownerId) return;

    const alertId = getRouteParam(req.params.alertId);

    if (!alertId || !mongoose.Types.ObjectId.isValid(alertId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid alert ID",
      });
    }

    const alert = await Alert.findById(alertId).lean();

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found",
      });
    }

    const projectExists = await verifyProjectOwnership(
      alert.projectId.toString(),
      ownerId
    );

    if (!projectExists) {
      return res.status(404).json({
        success: false,
        message: "Alert not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: alert,
    });
  } catch (error) {
    console.error("Get alert error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve alert",
    });
  }
};

// ACKNOWLEDGE ALERT
export const acknowledgeAlertController = async (
  req: Request,
  res: Response
) => {
  try {
    const ownerId = getDevelopmentOwnerId(res);
    if (!ownerId) return;

    const alertId = getRouteParam(req.params.alertId);

    if (!alertId || !mongoose.Types.ObjectId.isValid(alertId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid alert ID",
      });
    }

    const alert = await Alert.findById(alertId);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found",
      });
    }

    const projectExists = await verifyProjectOwnership(
      alert.projectId.toString(),
      ownerId
    );

    if (!projectExists) {
      return res.status(404).json({
        success: false,
        message: "Alert not found",
      });
    }

    const updatedAlert = await acknowledgeAlert(alertId);

    if (!updatedAlert) {
      return res.status(409).json({
        success: false,
        message: "Only active alerts can be acknowledged",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Alert acknowledged successfully",
      data: updatedAlert,
    });
  } catch (error) {
    console.error("Acknowledge alert error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to acknowledge alert",
    });
  }
};