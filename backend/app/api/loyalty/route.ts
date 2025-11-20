import { type NextRequest, NextResponse } from "next/server"
import { getFirebaseAdmin } from "@/lib/firebase-admin"

export async function GET(request: NextRequest) {
  const sessionCookie = request.cookies.get("session")

  if (!sessionCookie) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  try {
    const db = getFirebaseAdmin()
    const userDoc = await db.collection("users").doc(sessionCookie.value).get()

    if (!userDoc.exists) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ loyaltyPoints: userDoc.data()!.loyaltyPoints })
  } catch (error) {
    console.error("Error fetching loyalty points:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
