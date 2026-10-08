import connectionDB from "@/lib/db";
import User from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        await connectionDB()
        const { userId, location } = await req.json()
        if (!userId || !location) {
            return NextResponse.json({ message: "User Id or Location not found" }, { status: 400 })
        }
        const user = await User.findByIdAndUpdate(userId, { location })
        if (!user) {
            return NextResponse.json({ message: "User not updated" }, { status: 400 })
        }
         return NextResponse.json({ message: "Location updated" }, { status: 200 })
    } catch (error) {
        return NextResponse.json({ message: "Update location error" }, { status: 500 })
    }
}