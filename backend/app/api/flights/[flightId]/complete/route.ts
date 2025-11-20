import { type NextRequest, NextResponse } from "next/server"
import { getFirebaseAdmin } from "@/lib/firebase-admin"

export async function POST(request: NextRequest, { params }: { params: Promise<{ flightId: string }> }) {
  const sessionCookie = request.cookies.get("session")

  if (!sessionCookie) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  try {
    const { flightId } = await params
    const db = getFirebaseAdmin()

    await db.collection("flights").doc(flightId).update({
      status: "completed",
    })

    const packagesSnapshot = await db.collection("packages").where("flightId", "==", flightId).get()

    for (const packageDoc of packagesSnapshot.docs) {
      await packageDoc.ref.update({
        status: "delivered",
      })

      const pkg = packageDoc.data()
      if (pkg.userId) {
        const userRef = db.collection("users").doc(pkg.userId)
        const userData = (await userRef.get()).data()!
        await userRef.update({
          packagesDelivered: userData.packagesDelivered + 1,
          loyaltyPoints: userData.loyaltyPoints + 50,
        })
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error completing flight:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
