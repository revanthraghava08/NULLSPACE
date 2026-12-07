
import mongoose from "mongoose";

import Alert from "../models/Alert";

import type {
  AlertSeverity,
  AlertSource,
  AlertType,
  SensorType,
  CreateAlertInput,
} from "@nullspace/shared";
import { emitProjectAlert } from "../socket/socket";

interface UpsertAlertInput extends CreateAlertInput {
  projectId: string;
  spaceId: string;
  sensorName: string;
  sensorType: SensorType;
  unit: string;
}

const isDuplicateKeyError = (error: unknown): boolean => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
};

// CREATE OR UPDATE AN UNRESOLVED ALERT

export const upsertSensorAlert = async (input: UpsertAlertInput) => {
  const filter = {
    sensorId: input.sensorId,
    type: input.type,
    source: input.source,
    isOpen: true,
  };

  const update = {
    $set: {
      projectId: input.projectId,
      spaceId: input.spaceId,
      sensorName: input.sensorName,
      sensorType: input.sensorType,
      severity: input.severity,
      message: input.message,
      observedValue: input.observedValue,
      thresholdValue: input.thresholdValue,
      unit: input.unit,
    },
    $setOnInsert: {
      status: "active",
      triggeredAt: new Date(),
      isOpen: true,
    },
  };

  let alert;

  try {
    alert = await Alert.findOneAndUpdate(filter, update, {
      returnDocument: "after",
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    });
  } catch (error) {
    if (!isDuplicateKeyError(error)) {
      throw error;
    }

    alert = await Alert.findOneAndUpdate(filter, update, {
      returnDocument: "after",
      runValidators: true,
    });
  }

  if (alert) {
    emitProjectAlert(alert.projectId.toString(), alert.toObject());
  }

  return alert;
};


// ACKNOWLEDGE AN ACTIVE ALERT

export const acknowledgeAlert = async (alertId: string) => {
  if (!mongoose.Types.ObjectId.isValid(alertId)) {
    return null;
  }

  const alert = await Alert.findOneAndUpdate(
    {
      _id: alertId,
      status: "active",
      isOpen: true,
    },
    {
      $set: {
        status: "acknowledged",
        acknowledgedAt: new Date(),
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (alert) {
    emitProjectAlert(alert.projectId.toString(), alert.toObject());
  }

  return alert;
};


// RESOLVE AN UNRESOLVED ALERT

export const resolveSensorAlert = async (
  sensorId: string,
  type: AlertType,
  source: AlertSource
) => {
  const alert = await Alert.findOneAndUpdate(
    {
      sensorId,
      type,
      source,
      isOpen: true,
    },
    {
      $set: {
        status: "resolved",
        isOpen: false,
        resolvedAt: new Date(),
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (alert) {
    emitProjectAlert(alert.projectId.toString(), alert.toObject());
  }

  return alert;
};


// RESOLVE ALL UNRESOLVED ALERTS FOR A SENSOR

export const resolveAllSensorAlerts = async (sensorId: string) => {
  const alerts = await Alert.find({
    sensorId,
    isOpen: true,
  });

  if (alerts.length === 0) {
    return;
  }

  await Alert.updateMany(
    {
      sensorId,
      isOpen: true,
    },
    {
      $set: {
        status: "resolved",
        isOpen: false,
        resolvedAt: new Date(),
      },
    },
    {
      runValidators: true,
    }
  );

  for (const alert of alerts) {
    emitProjectAlert(alert.projectId.toString(), {
      ...alert.toObject(),
      status: "resolved",
      isOpen: false,
      resolvedAt: new Date(),
    });
  }
};