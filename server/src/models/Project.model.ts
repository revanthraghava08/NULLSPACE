import mongoose, { Schema } from "mongoose";

const projectSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    description: {
      type: String,
      maxlength: 500,
    },

    ownerId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User",
      index: true,
    },

    status: {
      type: String,
      enum: ["active", "archived"],
      default: "active",
    },

    timestamps: {
      createdAt: {
        type: Date,
        default: Date.now,
      },
      updatedAt: {
        type: Date,
        default: Date.now,
      },
    },
  },
  {
    versionKey: false,
  }
);

projectSchema.index({ ownerId: 1, status: 1 });

const Project = mongoose.model("Project", projectSchema);

export default Project;