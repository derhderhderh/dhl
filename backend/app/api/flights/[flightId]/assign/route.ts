import { type NextRequest, NextResponse } from "next/server"
import { getFirebaseAdmin } from "@/lib/firebase-admin"

export async function POST(request: NextRequest, { params }: { params: Promise<{ flightId: string }> }) {
  const sessionCookie = request.cookies.get("session")

  if (!sessionCookie) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  try {
    const { flightId } = await params
    const body = await request.json()
    const { packageId } = body

    const db = getFirebaseAdmin()

    await db.collection("packages").doc(packageId).update({
      flightId,
      status: "in_transit",
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error assigning package:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
