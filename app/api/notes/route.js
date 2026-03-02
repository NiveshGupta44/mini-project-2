import dbConnect from "@/lib/db";
import Note from "@/models/note";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await dbConnect();
    const notes = await Note.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: notes });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}

export async function POST(request) {
  try {
    await dbConnect()
    const body = await request.json()

    console.log("POST BODY:", body)
    console.log("CREATING NOTE...");


    const note = await Note.create(body)
    return NextResponse.json({ success: true, data: note }, { status: 201 })
  } catch (error) {
    console.error("POST ERROR:", error.message)
    return NextResponse.json({ success: false, error: error.message }, { status: 400 })
  }
}

