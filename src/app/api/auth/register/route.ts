import { NextRequest, NextResponse } from "next/server";
import connectionDB from "@/lib/db";
import User from "@/models/user.model";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
    try {
        let body: unknown;
        try {
            body = await request.json();
        }
        catch (error) {
            if (error instanceof SyntaxError) {
                return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
            }
            throw error;
        }

        if (typeof body !== "object" || body === null || Array.isArray(body)) {
            return NextResponse.json({ error: "Request body must be a JSON object" }, { status: 400 });
        }

        const { name, email, password } = body as Record<string, unknown>;

        if (
            typeof name !== "string" || !name.trim() ||
            typeof email !== "string" || !email.trim() ||
            typeof password !== "string" || !password
        ) {
            return NextResponse.json({
                error: "Name, email, and password are required. Use the `password` field.",
            }, { status: 400 });
        }

        if (password.length < 6) {
            return NextResponse.json({ error: "Password must be at least 6 characters long" }, { status: 400 });
        }

        const normalizedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        await connectionDB();

        const existUser = await User.findOne({ email: normalizedEmail });

        if (existUser) {
            return NextResponse.json({ error: "User already exists" }, { status: 400 });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name: normalizedName,
            email: normalizedEmail,
            password: hashedPassword,
        });

        return NextResponse.json({
            message: "User created successfully",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
            },
        }, { status: 201 });
    }
    catch (err) {
        console.error(err);
        return NextResponse.json({ error: "Failed to register" }, { status: 500 });
    }
}
