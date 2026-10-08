import mongoose from "mongoose";

interface IDelevaryAssignment {
    _id: mongoose.Types.ObjectId
    order: mongoose.Types.ObjectId
    broadcastedTo: mongoose.Types.ObjectId[]
    assignTo: mongoose.Types.ObjectId | null
    status: "BROADCASTED" | "ASSIGNED" | "COMPLETED"
    acceptedAt: Date
    createdAt: Date
    updatedAt: Date
}

const delivaryAssignmentSchema = new mongoose.Schema<IDelevaryAssignment>({
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order"
    },
    broadcastedTo: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    assignTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    status: {
        type: String,
        enum: ["BROADCASTED", "ASSIGNED", "COMPLETED"],
        default: "BROADCASTED"
    },
    acceptedAt: {
        type: Date
    }
}, { timestamps: true })

const DelevaryAssignment = mongoose.models.DelevaryAssignment || mongoose.model("DelevaryAssignment", delivaryAssignmentSchema)

export default DelevaryAssignment