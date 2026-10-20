import connectionDB from "@/lib/db";
import Order from "@/models/order.model";
import User from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        await connectionDB()
        const { userId, items, paymentMethod, totalAmount, address } = await req.json()
        if (!userId || !Array.isArray(items) || items.length === 0 || !paymentMethod || typeof totalAmount !== "number" || !address) {
            return NextResponse.json(
                { message: "Required order details are missing or invalid" }, { status: 400 }
            )
        }

        const normalizedPaymentMethod = typeof paymentMethod === "string"
            ? paymentMethod.toUpperCase()
            : ""
        if (normalizedPaymentMethod !== "COD" && normalizedPaymentMethod !== "ONLINE") {
            return NextResponse.json(
                { message: "Invalid payment method" },
                { status: 400 }
            )
        }
        if (normalizedPaymentMethod === "ONLINE") {
            return NextResponse.json(
                { message: "Online payments are not supported yet" },
                { status: 400 }
            )
        }

        const user = await User.findById(userId)
        if (!user) {
            return NextResponse.json(
                { message: "User not found" }, { status: 404 }
            )
        }

        const newOrder = await Order.create({
            user: userId,
            items,
            paymentMethod: normalizedPaymentMethod,
            totalAmount,
            address,
        })
        return NextResponse.json({ newOrder }, { status: 201 })
    } catch (error) {
        console.error("Place order error:", error)
        return NextResponse.json(
            { message: "Failed to place order" },
            { status: 500 }
        )
    }
}