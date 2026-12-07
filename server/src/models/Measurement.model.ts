import mongoose, { Schema } from "mongoose";

const measurementSchema = new Schema(
  {
    sensorId: {
      type: Schema.Types.ObjectId,
      ref: "Sensor",
      required: true,
    },

    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },

    spaceId: {
      type: Schema.Types.ObjectId,
      ref: "Space",
      required: true,
    },

    value: {
      type: Number,
      required: true,
    },

    unit: {
      type: String,
      required: true,
    },

    recordedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

measurementSchema.index({ sensorId: 1, recordedAt: -1 });
measurementSchema.index({ projectId: 1, recordedAt: -1 });
measurementSchema.index({ spaceId: 1, recordedAt: -1 });

const Measurement = mongoose.model(
  "Measurement",
  measurementSchema
);

export default Measurement;