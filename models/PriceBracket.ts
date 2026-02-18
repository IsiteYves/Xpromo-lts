import mongoose, { Document, Schema } from 'mongoose';

export interface IPriceBracket extends Document {
    name: string;
    quantity: number;
    price: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const PriceBracketSchema = new Schema<IPriceBracket>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
            unique: true,
        },
        price: {
            type: Number,
            required: true,
            min: 0,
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

// Note: quantity index is automatically created by unique: true
PriceBracketSchema.index({ isActive: 1 });

const PriceBracket = mongoose.models.PriceBracket || mongoose.model<IPriceBracket>('PriceBracket', PriceBracketSchema);

export default PriceBracket;

