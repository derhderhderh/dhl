import { type NextRequest, NextResponse } from "next/server"
import { getFirebaseAdmin } from "@/lib/firebase-admin"

export async function GET(request: NextRequest) {
  const sessionCookie = request.cookies.get("session")

  if (!sessionCookie) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  try {
    const db = getFirebaseAdmin()
    const packagesSnapshot = await db.collection("packages").where("userId", "==", sessionCookie.value).get()

    const packages = packagesSnapshot.docs.map((doc) => doc.data())
    return NextResponse.json(packages)
  } catch (error) {
    console.error("Error fetching packages:", error)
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
    const { destination, weight, description } = body

    const db = getFirebaseAdmin()
    const packageId = `PKG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    await db
      .collection("packages")
      .doc(packageId)
      .set({
        packageId,
        userId: sessionCookie.value,
        destination,
        weight: Number.parseFloat(weight),
        description,
        status: "pending",
        flightId: null,
        createdAt: new Date().toISOString(),
      })

    const userRef = db.collection("users").doc(sessionCookie.value)
    await userRef.update({
      packagesSubmitted: (await userRef.get()).data()!.packagesSubmitted + 1,
      loyaltyPoints: (await userRef.get()).data()!.loyaltyPoints + 10,
    })

    return NextResponse.json({ success: true, packageId })
  } catch (error) {
    console.error("Error creating package:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
