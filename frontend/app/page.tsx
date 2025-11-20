"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"

interface User {
  discordId: string
  username: string
  loyaltyPoints: number
  packagesSubmitted: number
  packagesDelivered: number
}

interface Package {
  packageId: string
  userId?: string
  destination: string
  weight: number
  description: string
  status: string
  flightId: string | null
}

interface Flight {
  flightId: string
  flightNumber: string
  destination: string
  status: string
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [packages, setPackages] = useState<Package[]>([])
  const [flights, setFlights] = useState<Flight[]>([])
  const [allPackages, setAllPackages] = useState<Package[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<"user" | "admin">("user")

  const [packageForm, setPackageForm] = useState({
    destination: "",
    weight: "",
    description: "",
  })

  const [flightForm, setFlightForm] = useState({
    flightNumber: "",
    destination: "",
  })

  const [assignForm, setAssignForm] = useState({
    packageId: "",
    flightId: "",
  })

  useEffect(() => {
    fetchUser()
  }, [])

  useEffect(() => {
    if (user) {
      fetchPackages()
      fetchFlights()
      if (view === "admin") {
        fetchAllPackages()
      }
    }
  }, [user, view])

  const fetchUser = async () => {
    try {
      const response = await fetch(`${API_URL}/api/user`, {
        credentials: "include",
      })
      if (response.ok) {
        const data = await response.json()
        setUser(data)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const fetchPackages = async () => {
    try {
      const response = await fetch(`${API_URL}/api/packages`, {
        credentials: "include",
      })
      if (response.ok) {
        const data = await response.json()
        setPackages(data)
      }
    } catch (error) {
      console.error(error)
    }
  }

  const fetchAllPackages = async () => {
    try {
      const response = await fetch(`${API_URL}/api/packages/all`, {
        credentials: "include",
      })
      if (response.ok) {
        const data = await response.json()
        setAllPackages(data)
      }
    } catch (error) {
      console.error(error)
    }
  }

  const fetchFlights = async () => {
    try {
      const response = await fetch(`${API_URL}/api/flights`, {
        credentials: "include",
      })
      if (response.ok) {
        const data = await response.json()
        setFlights(data)
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handleLogin = () => {
    window.location.href = `${API_URL}/api/auth/discord`
  }

  const handleSubmitPackage = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch(`${API_URL}/api/packages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(packageForm),
      })
      if (response.ok) {
        setPackageForm({ destination: "", weight: "", description: "" })
        fetchPackages()
        fetchUser()
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handleCreateFlight = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch(`${API_URL}/api/flights`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(flightForm),
      })
      if (response.ok) {
        setFlightForm({ flightNumber: "", destination: "" })
        fetchFlights()
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handleAssignPackage = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch(`${API_URL}/api/flights/${assignForm.flightId}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ packageId: assignForm.packageId }),
      })
      if (response.ok) {
        setAssignForm({ packageId: "", flightId: "" })
        fetchPackages()
        fetchAllPackages()
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handleCompleteFlight = async (flightId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/flights/${flightId}/complete`, {
        method: "POST",
        credentials: "include",
      })
      if (response.ok) {
        fetchFlights()
        fetchPackages()
        fetchAllPackages()
        fetchUser()
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/api/logout`, {
        method: "POST",
        credentials: "include",
      })
      setUser(null)
      setPackages([])
      setFlights([])
    } catch (error) {
      console.error(error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="p-8 max-w-md w-full">
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-bold text-red-600">DHL Flying System</h1>
            <p className="text-gray-600">Login with Discord to access the dashboard</p>
            <Button onClick={handleLogin} className="w-full bg-blue-600 hover:bg-blue-700">
              Login with Discord
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-red-600 text-white p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">DHL Flying System</h1>
          <div className="flex gap-4 items-center">
            <span>{user.username}</span>
            <Button onClick={handleLogout} variant="secondary" size="sm">
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <div className="flex gap-4 mb-6">
          <Button onClick={() => setView("user")} variant={view === "user" ? "default" : "outline"}>
            User Dashboard
          </Button>
          <Button onClick={() => setView("admin")} variant={view === "admin" ? "default" : "outline"}>
            Admin Dashboard
          </Button>
        </div>

        {view === "user" && (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Your Statistics</h2>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <div className="text-sm text-gray-600">Loyalty Points</div>
                  <div className="text-2xl font-bold">{user.loyaltyPoints}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Packages Submitted</div>
                  <div className="text-2xl font-bold">{user.packagesSubmitted}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Packages Delivered</div>
                  <div className="text-2xl font-bold">{user.packagesDelivered}</div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Submit Package</h2>
              <form onSubmit={handleSubmitPackage} className="space-y-4">
                <Input
                  placeholder="Destination"
                  value={packageForm.destination}
                  onChange={(e) => setPackageForm({ ...packageForm, destination: e.target.value })}
                  required
                />
                <Input
                  placeholder="Weight (kg)"
                  type="number"
                  step="0.1"
                  value={packageForm.weight}
                  onChange={(e) => setPackageForm({ ...packageForm, weight: e.target.value })}
                  required
                />
                <Input
                  placeholder="Description"
                  value={packageForm.description}
                  onChange={(e) => setPackageForm({ ...packageForm, description: e.target.value })}
                  required
                />
                <Button type="submit">Submit Package</Button>
              </form>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Your Packages</h2>
              <div className="space-y-2">
                {packages.length === 0 ? (
                  <p className="text-gray-500">No packages submitted yet</p>
                ) : (
                  packages.map((pkg) => (
                    <div key={pkg.packageId} className="border p-4 rounded">
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <strong>ID:</strong> {pkg.packageId}
                        </div>
                        <div>
                          <strong>Status:</strong> {pkg.status}
                        </div>
                        <div>
                          <strong>Destination:</strong> {pkg.destination}
                        </div>
                        <div>
                          <strong>Weight:</strong> {pkg.weight}kg
                        </div>
                        <div className="col-span-2">
                          <strong>Description:</strong> {pkg.description}
                        </div>
                        {pkg.flightId && (
                          <div className="col-span-2">
                            <strong>Flight:</strong> {pkg.flightId}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        )}

        {view === "admin" && (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Create Flight</h2>
              <form onSubmit={handleCreateFlight} className="space-y-4">
                <Input
                  placeholder="Flight Number"
                  value={flightForm.flightNumber}
                  onChange={(e) => setFlightForm({ ...flightForm, flightNumber: e.target.value })}
                  required
                />
                <Input
                  placeholder="Destination"
                  value={flightForm.destination}
                  onChange={(e) => setFlightForm({ ...flightForm, destination: e.target.value })}
                  required
                />
                <Button type="submit">Create Flight</Button>
              </form>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Flights</h2>
              <div className="space-y-2">
                {flights.length === 0 ? (
                  <p className="text-gray-500">No flights created yet</p>
                ) : (
                  flights.map((flight) => (
                    <div key={flight.flightId} className="border p-4 rounded">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <div>
                            <strong>Flight:</strong> {flight.flightNumber}
                          </div>
                          <div>
                            <strong>ID:</strong> {flight.flightId}
                          </div>
                          <div>
                            <strong>Destination:</strong> {flight.destination}
                          </div>
                          <div>
                            <strong>Status:</strong> {flight.status}
                          </div>
                        </div>
                        {flight.status === "scheduled" && (
                          <Button onClick={() => handleCompleteFlight(flight.flightId)} size="sm">
                            Complete Flight
                          </Button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Assign Package to Flight</h2>
              <form onSubmit={handleAssignPackage} className="space-y-4">
                <Input
                  placeholder="Package ID"
                  value={assignForm.packageId}
                  onChange={(e) => setAssignForm({ ...assignForm, packageId: e.target.value })}
                  required
                />
                <Input
                  placeholder="Flight ID"
                  value={assignForm.flightId}
                  onChange={(e) => setAssignForm({ ...assignForm, flightId: e.target.value })}
                  required
                />
                <Button type="submit">Assign Package</Button>
              </form>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">All Packages</h2>
              <div className="space-y-2">
                {allPackages.length === 0 ? (
                  <p className="text-gray-500">No packages in system</p>
                ) : (
                  allPackages.map((pkg) => (
                    <div key={pkg.packageId} className="border p-4 rounded">
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <strong>ID:</strong> {pkg.packageId}
                        </div>
                        <div>
                          <strong>Status:</strong> {pkg.status}
                        </div>
                        <div>
                          <strong>User:</strong> {pkg.userId}
                        </div>
                        <div>
                          <strong>Destination:</strong> {pkg.destination}
                        </div>
                        <div>
                          <strong>Weight:</strong> {pkg.weight}kg
                        </div>
                        <div className="col-span-2">
                          <strong>Description:</strong> {pkg.description}
                        </div>
                        {pkg.flightId && (
                          <div className="col-span-2">
                            <strong>Flight:</strong> {pkg.flightId}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
