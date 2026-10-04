import { NextResponse } from "next/server"
import { auth } from "@/auth"
import connectionDB from "@/lib/db"
import User from "@/models/user.model"

// Bangladeshi phone number: 11 digits starting with 013-019 (optionally with +88)
const BD_PHONE_REGEX = /^(?:\+8801|01)[3-9]\d{8}$/

export async function GET() {
  try {
    await connectionDB()

    const sessionUser = await auth()
    if (!sessionUser?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const authUser = await User.findById(sessionUser.user.id).select("name mobile")
    if (!authUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({
      name: authUser.name || "",
      mobile: authUser.mobile || "",
    })
  } catch (error) {
    console.error("GET Profile Error:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    await connectionDB()

    const sessionUser = await auth()
    if (!sessionUser?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const name = body.name?.trim()
    const mobile = body.mobile?.trim()

    if (!name || !mobile) {
      return NextResponse.json(
        { error: "Name and Mobile number are required." },
        { status: 400 }
      )
    }

    if (!BD_PHONE_REGEX.test(mobile)) {
      return NextResponse.json(
        { error: "Invalid Bangladeshi number. Must be an 11-digit mobile (e.g. 01920769933)." },
        { status: 400 }
      )
    }

    const updatedUser = await User.findByIdAndUpdate(
      sessionUser.user.id,
      { $set: { name, mobile } },
      { new: true }
    )

    if (!updatedUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        name: updatedUser.name,
        mobile: updatedUser.mobile,
      },
    })
  } catch (error) {
    console.error("POST Profile Error:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}