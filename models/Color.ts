import mongoose, { Document, Schema } from 'mongoose';

export interface IColorImage {
  url: string;
  altText?: string;
  position?: number;
}

export interface IColor extends Document {
  name: string;
  hexCode: string;
  images: IColorImage[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ColorImageSchema = new Schema<IColorImage>({
  url: { type: String, required: true },
  altText: { type: String },
  position: { type: Number, default: 0 },
}, { _id: false });

const ColorSchema = new Schema<IColor>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    hexCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    images: [ColorImageSchema],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

ColorSchema.index({ name: 1 });
ColorSchema.index({ hexCode: 1 });
ColorSchema.index({ isActive: 1 });

const Color = mongoose.models.Color || mongoose.model<IColor>('Color', ColorSchema);

export default Color;
