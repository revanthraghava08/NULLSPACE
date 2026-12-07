import mongoose, { Schema } from "mongoose";

const spaceSchema = new Schema(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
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
      enum: ["room", "office", "warehouse", "custom"],
      required: true,
    },

    dimensions: {
      width: { type: Number, required: true, min: 0 },
      height: { type: Number, required: true, min: 0 },
      depth: { type: Number, required: true, min: 0 },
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

spaceSchema.index({ projectId: 1, name: 1 });

const Space = mongoose.model("Space", spaceSchema);

export default Space;