import mongoose, { Schema } from "mongoose";

interface IGrocery {
    _id?: mongoose.Types.ObjectId;
    name: string;
    quantity: number;
    price: number;
    category: string;
    image: string;
    createdAt: Date;
    updatedAt: Date;
}

const grocerySchema = new Schema<IGrocery>({
    name: { type: String, required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true },
    category: {
        type: String,
        required: true,
        enum: [
            'Fruits & Vegetables',
            'Dairy & Eggs',
            'Bakery & Snacks',
            'Meat & Seafood',
            'Beverages',
            'Rice, Dal & Spices',
            'Household & Cleaning',
            'Others',
        ]
    },
    image: { type: String },
}, { timestamps: true });

const Grocery = mongoose.models.Grocery || mongoose.model<IGrocery>('Grocery', grocerySchema);

export default Grocery;