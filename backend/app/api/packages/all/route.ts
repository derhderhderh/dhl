import { type NextRequest, NextResponse } from "next/server"
import { getFirebaseAdmin } from "@/lib/firebase-admin"

export async function GET(request: NextRequest) {
  const sessionCookie = request.cookies.get("session")

  if (!sessionCookie) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  try {
    const db = getFirebaseAdmin()
    const packagesSnapshot = await db.collection("packages").get()

    const packages = packagesSnapshot.docs.map((doc) => doc.data())
    return NextResponse.json(packages)
  } catch (error) {
    console.error("Error fetching all packages:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
