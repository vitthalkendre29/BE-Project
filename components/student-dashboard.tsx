"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, FileText, Clock, CheckCircle, AlertCircle, LogOut, Loader2 } from "lucide-react"
import { ComplaintForm } from "@/components/complaint-form"
import { ComplaintDetails } from "@/components/complaint-details"
import { useRouter } from "next/navigation"
import type { User } from "@supabase/supabase-js"

interface Profile {
  id: string
  email: string
  full_name: string
  student_id: string
  role: string
  created_at: string
}

interface Complaint {
  id: string
  title: string
  description: string
  status: "pending" | "in_review" | "resolved" | "closed"
  priority: "low" | "medium" | "high" | "urgent"
  pseudonym: string
  created_at: string
  updated_at: string
  category: {
    name: string
  }
}

interface StudentDashboardProps {
  user: User
  profile: Profile
}

export function StudentDashboard({ user, profile }: StudentDashboardProps) {
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null)
  const [showComplaintForm, setShowComplaintForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [debugMode, setDebugMode] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    console.log("🎯 StudentDashboard mounted with:", { user: user.id, profile: profile.full_name })
    fetchComplaints()
    
    // Auto-enable debug mode if no complaints after 3 seconds
    const debugTimer = setTimeout(() => {
      if (complaints.length === 0 && !loading) {
        console.log("🐛 No complaints found, enabling debug mode")
        setDebugMode(true)
      }
    }, 3000)

    return () => clearTimeout(debugTimer)
  }, [])

  const fetchComplaints = async () => {
    try {
      console.log("🔍 Fetching complaints for user:", user.id)
      setError(null)
      
      const { data, error } = await supabase
        .from("complaints")
        .select(
          `
          *,
          category:complaint_categories(name)
        `,
        )
        .eq("student_id", user.id)
        .order("created_at", { ascending: false })

      console.log("📊 Complaints query result:", { data, error })

      if (error) {
        console.error("❌ Error fetching complaints:", error)
        setError(error.message)
        throw error
      }
      
      console.log("✅ Fetched complaints:", data?.length || 0)
      setComplaints(data || [])
    } catch (error) {
      console.error("💥 Error in fetchComplaints:", error)
      setError(error instanceof Error ? error.message : "Failed to fetch complaints")
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    console.log("🚪 Signing out...")
    await supabase.auth.signOut()
    router.push("/auth/login")
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "in_review":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "resolved":
        return "bg-green-100 text-green-800 border-green-200"
      case "closed":
        return "bg-gray-100 text-gray-800 border-gray-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4" />
      case "in_review":
        return <AlertCircle className="w-4 h-4" />
      case "resolved":
        return <CheckCircle className="w-4 h-4" />
      case "closed":
        return <CheckCircle className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "low":
        return "bg-green-100 text-green-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "high":
        return "bg-orange-100 text-orange-800"
      case "urgent":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  // Debug panel component
  const DebugPanel = () => (
    <Card className="mb-6 border-orange-200 bg-orange-50">
      <CardHeader>
        <CardTitle className="text-orange-800 flex items-center">
          🐛 Debug Information
          <Button 
            variant="outline" 
            size="sm" 
            className="ml-auto"
            onClick={() => setDebugMode(false)}
          >
            Hide Debug
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div><strong>User ID:</strong> {user.id}</div>
        <div><strong>User Email:</strong> {user.email}</div>
        <div><strong>Profile Name:</strong> {profile.full_name}</div>
        <div><strong>Profile Role:</strong> {profile.role}</div>
        <div><strong>Complaints Count:</strong> {complaints.length}</div>
        <div><strong>Loading:</strong> {loading.toString()}</div>
        {error && <div className="text-red-600"><strong>Error:</strong> {error}</div>}
        <div className="mt-4">
          <Button 
            size="sm" 
            variant="outline" 
            onClick={fetchComplaints}
            disabled={loading}
          >
            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Retry Fetch Complaints
          </Button>
        </div>
      </CardContent>
    </Card>
  )

  if (showComplaintForm) {
    return (
      <ComplaintForm
        onBack={() => setShowComplaintForm(false)}
        onSubmit={() => {
          setShowComplaintForm(false)
          fetchComplaints()
        }}
      />
    )
  }

  if (selectedComplaint) {
    return (
      <ComplaintDetails
        complaint={selectedComplaint}
        onBack={() => setSelectedComplaint(null)}
        onUpdate={fetchComplaints}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-primary">Student Dashboard</h1>
            <p className="text-sm text-muted-foreground">Welcome back, {profile.full_name}</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setDebugMode(!debugMode)}
            >
              🐛 Debug
            </Button>
            <Button onClick={handleSignOut} variant="outline" size="sm">
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {debugMode && <DebugPanel />}
        
        {error && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <div className="text-red-800">
                <strong>Error:</strong> {error}
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="complaints">My Complaints</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Complaints</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{complaints.length}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending</CardTitle>
                  <Clock className="h-4 w-4 text-yellow-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{complaints.filter((c) => c.status === "pending").length}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">In Review</CardTitle>
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{complaints.filter((c) => c.status === "in_review").length}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Resolved</CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {complaints.filter((c) => c.status === "resolved" || c.status === "closed").length}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Get started with submitting a new complaint</CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={() => setShowComplaintForm(true)} className="w-full md:w-auto">
                  <Plus className="w-4 h-4 mr-2" />
                  Submit New Complaint
                </Button>
              </CardContent>
            </Card>

            {/* Recent Complaints */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Complaints</CardTitle>
                <CardDescription>Your most recent complaint submissions</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8 text-muted-foreground flex items-center justify-center">
                    <Loader2 className="w-6 h-6 mr-2 animate-spin" />
                    Loading complaints...
                  </div>
                ) : complaints.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">You haven't submitted any complaints yet.</p>
                    <Button onClick={() => setShowComplaintForm(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Submit Your First Complaint
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {complaints.slice(0, 3).map((complaint) => (
                      <div
                        key={complaint.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                        onClick={() => setSelectedComplaint(complaint)}
                      >
                        <div className="flex-1">
                          <h4 className="font-medium">{complaint.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {complaint.category?.name} • {new Date(complaint.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge className={getPriorityColor(complaint.priority)}>{complaint.priority}</Badge>
                          <Badge className={getStatusColor(complaint.status)}>
                            {getStatusIcon(complaint.status)}
                            <span className="ml-1 capitalize">{complaint.status.replace("_", " ")}</span>
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="complaints" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">My Complaints</h2>
                <p className="text-muted-foreground">View and track all your submitted complaints</p>
              </div>
              <Button onClick={() => setShowComplaintForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                New Complaint
              </Button>
            </div>

            {loading ? (
              <div className="text-center py-12 text-muted-foreground flex items-center justify-center">
                <Loader2 className="w-8 h-8 mr-2 animate-spin" />
                Loading complaints...
              </div>
            ) : complaints.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No complaints yet</h3>
                  <p className="text-muted-foreground mb-6">
                    You haven't submitted any complaints. Start by submitting your first complaint.
                  </p>
                  <Button onClick={() => setShowComplaintForm(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Submit First Complaint
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {complaints.map((complaint) => (
                  <Card
                    key={complaint.id}
                    className="hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => setSelectedComplaint(complaint)}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg">{complaint.title}</CardTitle>
                          <CardDescription className="mt-1">
                            Submitted as {complaint.pseudonym} • {new Date(complaint.created_at).toLocaleDateString()}
                          </CardDescription>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge className={getPriorityColor(complaint.priority)}>{complaint.priority}</Badge>
                          <Badge className={getStatusColor(complaint.status)}>
                            {getStatusIcon(complaint.status)}
                            <span className="ml-1 capitalize">{complaint.status.replace("_", " ")}</span>
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground line-clamp-2">{complaint.description}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Category: {complaint.category?.name}</span>
                        <span className="text-sm text-primary hover:text-primary/80">View Details →</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}