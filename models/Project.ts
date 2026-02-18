import mongoose, { Schema, Document } from "mongoose";

export interface IProject extends Document {
  projectFor: string;
  budget: string;
  quantity: number;
  deadline?: Date;
  noDeadline: boolean;
  logo?: string;
  specialInstructions?: string;
  name: string;
  company?: string;
  phone: string;
  email: string;
  status: 'new' | 'in-progress' | 'completed' | 'cancelled';
  competitorQuoteUrl?: string;
  competitorQuoteName?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema: Schema = new Schema(
  {
    projectFor: { type: String, required: true },
    budget: { type: String, required: true },
    quantity: { type: Number, required: true },
    deadline: { type: Date },
    noDeadline: { type: Boolean, default: false },
    logo: { type: String },
    specialInstructions: { type: String },
    name: { type: String, required: true },
    company: { type: String },
    phone: { type: String, required: true },
    email: {
      type: String,
      required: true,
      validate: {
        validator: function (v: string) {
          return /^\S+@\S+\.\S+$/.test(v);
        },
        message: 'Please enter a valid email address'
      }
    },
    status: {
      type: String,
      enum: ['new', 'in-progress', 'completed', 'cancelled'],
      default: 'new'
    },
    competitorQuoteUrl: { type: String },
    competitorQuoteName: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.Project || mongoose.model<IProject>("Project", ProjectSchema);