import mongoose, { Schema } from "mongoose";

const sensorSchema = new Schema(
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

    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    type: {
      type: String,
      enum: [
        "temperature",
        "humidity",
        "noise",
        "light",
        "air_quality",
        "wifi_signal",
        "occupancy",
      ],
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "inactive", "maintenance"],
      default: "active",
    },

    position: {
      x: { type: Number, required: true },
      y: { type: Number, required: true },
      z: { type: Number, required: true },
    },

    unit: {
      type: String,
      required: true,
      minlength: 1,
      maxlength: 20,
    },

    timestamps: {
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now },
    },
  },
  {
    versionKey: false,
  }
);

sensorSchema.index({ projectId: 1, spaceId: 1 });
sensorSchema.index({ spaceId: 1, type: 1 });

const Sensor = mongoose.model("Sensor", sensorSchema);

export default Sensor;