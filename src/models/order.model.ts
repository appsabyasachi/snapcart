import mongoose, { Schema } from "mongoose";

export interface IOrder {
  _id?: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  items: Array<{
    grocery: mongoose.Types.ObjectId;
    name: string;
    price: string;
    unit: string;
    image: string;
    quantity: number;
  }>;
  isPaid: boolean;
  totalAmount: number;
  paymentMethod: "COD" | "ONLINE";
  address: {
    fullName: string;
    mobile: string;
    city: string;
    state: string;
    pincode: string;
    fullAddress: string;
    latitude: number;
    longitude: number;
  };
  assignment?: mongoose.Types.ObjectId;
  assignedDeliveryBoy?: mongoose.Types.ObjectId;
  status: "PENDING" | "OUT OF DELIVERY" | "DELIVERED";
  createdAt?: Date;
  updatedAt?: Date;
}

const orderSchema = new Schema<IOrder>({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  items: [
    {
      grocery: {
        type: Schema.Types.ObjectId,
        ref: "Grocery",
        required: true,
      },
      name: { type: String, required: true },
      price: { type: String, required: true },
      unit: { type: String, default: "unit" },
      image: { type: String, default: "" },
      quantity: { type: Number, required: true },
    },
  ],
  paymentMethod: {
    type: String,
    enum: ["COD", "ONLINE"],
    default: "COD",
  },
  isPaid: {
    type: Boolean,
    default: false,
  },
  totalAmount: {
    type: Number,
    required: true,
    default: 0,
  },
  address: {
    fullName: { type: String, required: true },
    mobile: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    fullAddress: { type: String, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
  },
  assignment: {
    type: Schema.Types.ObjectId,
    ref: "DeliveryAssignment",
  },
  assignedDeliveryBoy: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  status: {
    type: String,
    enum: ["PENDING", "OUT OF DELIVERY", "DELIVERED"],
    default: "PENDING",
  },
}, { timestamps: true });

const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);

export default Order;