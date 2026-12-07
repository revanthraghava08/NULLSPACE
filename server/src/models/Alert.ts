
import mongoose, { Schema } from "mongoose";
import {
  SENSOR_TYPES,
  type AlertSeverity,
  type AlertStatus,
  type AlertSource,
  type AlertType,
  type SensorType,
} from "@nullspace/shared";

const alertSchema = new Schema(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },

    spaceId: {
      type: Schema.Types.ObjectId,
      ref: "Space",
      required: true,
      index: true,
    },

    sensorId: {
      type: Schema.Types.ObjectId,
      ref: "Sensor",
      required: true,
      index: true,
    },

    sensorName: {
      type: String,
      required: true,
    },

    sensorType: {
      type: String,
      enum: SENSOR_TYPES,
      required: true,
    },

    type: {
      type: String,
      enum: [
        "threshold_exceeded",
        "threshold_below",
        "statistical_anomaly",
      ],
      required: true,
    },

    source: {
      type: String,
      enum: ["threshold", "anomaly"],
      required: true,
    },

    severity: {
      type: String,
      enum: ["info", "warning", "critical"],
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "acknowledged", "resolved"],
      default: "active",
      required: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    observedValue: {
      type: Number,
      required: true,
    },

    thresholdValue: {
      type: Number,
    },

    unit: {
      type: String,
      required: true,
    },

    triggeredAt: {
      type: Date,
      default: Date.now,
      required: true,
    },

    acknowledgedAt: {
      type: Date,
    },

    resolvedAt: {
      type: Date,
    },

    // Used to prevent duplicate unresolved alerts.
    isOpen: {
      type: Boolean,
      default: true,
      required: true,
    },
  },
  {
    versionKey: false,
  }
);

// Efficient alert filtering and history retrieval.
alertSchema.index({ projectId: 1, triggeredAt: -1 });
alertSchema.index({ spaceId: 1, status: 1 });
alertSchema.index({ sensorId: 1, triggeredAt: -1 });

// Only one unresolved alert per sensor, alert type, and source.
alertSchema.index(
  {
    sensorId: 1,
    type: 1,
    source: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      isOpen: true,
    },
  }
);

const Alert = mongoose.model("Alert", alertSchema);

export default Alert;
