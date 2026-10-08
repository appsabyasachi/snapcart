import connectionDB from "@/lib/db";
import User from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const { userId, socketId } = await req.json()
        if (typeof userId !== "string" || typeof socketId !== "string") {
            return NextResponse.json({ message: "userId and socketId are required" }, { status: 400 })
        }

        await connectionDB()
        const user = await User.findByIdAndUpdate(userId, {
            socketId,
            isOnline: true
        }, { new: true })
        if (!user) {
            return NextResponse.json({ message: "User not found" }, { status: 400 })
        }
        return NextResponse.json({ success: true }, { status: 200 })
    } catch (error) {
        console.error("Failed to register socket connection:", error)
        return NextResponse.json({ success: false }, { status: 500 })
    }
}