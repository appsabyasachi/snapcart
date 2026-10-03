import mongoose from "mongoose";

interface IUser {
    _id?: mongoose.Schema.Types.ObjectId,
    name: string,
    email: string,
    password?: string
    mobile?: string,
    image?: string,
    role: "USER" | "DELIVERY_BOY" | "ADMIN",
}

const userSchema = new mongoose.Schema<IUser>({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: false,
    },
    mobile: {
        type: String,
        sparse: true,
        unique: true,
    },
    role: {
        type: String,
        enum: ["USER", "DELIVERY_BOY", "ADMIN"],
        default: "USER",
    },
    image: {
        type: String,
        default: "https://res.cloudinary.com/dxj0gqv1e/image/upload/v1697040915/snapcart/default-avatar.png",
    },
}, { timestamps: true });


const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
