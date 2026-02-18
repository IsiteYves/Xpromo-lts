import mongoose, { Document, Schema } from 'mongoose';

export interface IDecorationMethod extends Document {
    name: string;
    details?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const DecorationMethodSchema = new Schema<IDecorationMethod>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            unique: true,
        },
        details: {
            type: String,
            trim: true,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

// Note: name index is automatically created by unique: true
DecorationMethodSchema.index({ isActive: 1 });

const DecorationMethod = mongoose.models.DecorationMethod || mongoose.model<IDecorationMethod>('DecorationMethod', DecorationMethodSchema);

export default DecorationMethod;

