import { auth } from "@/auth";
import User from "@/models/user.model";
import connectionDB from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json(
                { message: "User not authenticated" },
                { status: 401 }
            );
        }

        await connectionDB();
        const user = await User.findById(session.user.id).select("-password");
        if (!user) {
            return NextResponse.json(
                { message: "User not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(user);
    } catch (error) {
        console.error("GET /api/me failed:", error);
        return NextResponse.json(
            { message: "Failed to retrieve user" },
            { status: 500 }
        );
    }
}