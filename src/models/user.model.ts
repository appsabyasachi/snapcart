import mongoose from "mongoose";

interface IUser {
    _id?: mongoose.Schema.Types.ObjectId,
    name: string,
    email: string,
    password?: string
    mobile?: string,
    image?: string,
    role: "USER" | "DELIVERY_BOY" | "ADMIN",
    location: {
        type: {
            type: String,
            enum: String[],
            default: String
        },
        coordinates: {
            type: NumberConstructor,
            default: Number
        }
    },
    socketId: String | null
    isOnline: boolean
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
    },
    location: {
        type: {
          type: String,
            enum:["Point"],
            default: "Point"
        },
        coordinates: {
            type:[Number],
            default: [0,0]
        }
    },
    socketId: {
        type: String,
        default: null
    },
    isOnline: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });


const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
