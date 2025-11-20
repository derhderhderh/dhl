import { type NextRequest, NextResponse } from "next/server"
import { getFirebaseAdmin } from "@/lib/firebase-admin"

export async function GET(request: NextRequest) {
  const sessionCookie = request.cookies.get("session")

  if (!sessionCookie) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  try {
    const db = getFirebaseAdmin()
    const flightsSnapshot = await db.collection("flights").get()

    const flights = flightsSnapshot.docs.map((doc) => doc.data())
    return NextResponse.json(flights)
  } catch (error) {
    console.error("Error fetching flights:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const sessionCookie = request.cookies.get("session")

  if (!sessionCookie) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { flightNumber, destination } = body

    const db = getFirebaseAdmin()
    const flightId = `FLT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    await db.collection("flights").doc(flightId).set({
      flightId,
      flightNumber,
      destination,
      status: "scheduled",
      createdAt: new Date().toISOString(),
    })

    return NextResponse.json({ success: true, flightId })
  } catch (error) {
    console.error("Error creating flight:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
