"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Clock, CheckCircle, AlertCircle, Calendar, Tag, Flag } from "lucide-react"

interface ComplaintHistory {
  id: string
  previous_status: string | null
  new_status: string
  notes: string | null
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
  resolved_at: string | null
  category: {
    name: string
    description: string
  }
}

interface ComplaintDetailsProps {
  complaint: Complaint
  onBack: () => void
  onUpdate: () => void
}

export function ComplaintDetails({ complaint, onBack, onUpdate }: ComplaintDetailsProps) {
  const [history, setHistory] = useState<ComplaintHistory[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchComplaintHistory()
  }, [complaint.id])

  const fetchComplaintHistory = async () => {
    try {
      const { data, error } = await supabase
        .from("complaint_history")
        .select("*")
        .eq("complaint_id", complaint.id)
        .order("created_at", { ascending: false })

      if (error) throw error
      setHistory(data || [])
    } catch (error) {
      console.error("Error fetching complaint history:", error)
    } finally {
      setLoading(false)
    }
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center">
          <Button onClick={onBack} variant="ghost" size="sm" className="mr-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-primary">Complaint Details</h1>
            <p className="text-sm text-muted-foreground">Track the progress of your complaint</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Complaint Overview */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-xl">{complaint.title}</CardTitle>
                  <CardDescription className="mt-2">
                    Submitted as {complaint.pseudonym} on {formatDate(complaint.created_at)}
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getPriorityColor(complaint.priority)}>
                    <Flag className="w-3 h-3 mr-1" />
                    {complaint.priority}
                  </Badge>
                  <Badge className={getStatusColor(complaint.status)}>
                    {getStatusIcon(complaint.status)}
                    <span className="ml-1 capitalize">{complaint.status.replace("_", " ")}</span>
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center space-x-2">
                  <Tag className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">
                    <strong>Category:</strong> {complaint.category?.name}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">
                    <strong>Last Updated:</strong> {formatDate(complaint.updated_at)}
                  </span>
                </div>
                {complaint.resolved_at && (
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">
                      <strong>Resolved:</strong> {formatDate(complaint.resolved_at)}
                    </span>
                  </div>
                )}
              </div>

              <Separator />

              <div>
                <h4 className="font-medium mb-2">Description</h4>
                <p className="text-muted-foreground whitespace-pre-wrap">{complaint.description}</p>
              </div>

              {complaint.category?.description && (
                <div className="bg-muted/50 p-4 rounded-lg">
                  <h4 className="font-medium mb-2">Category Information</h4>
                  <p className="text-sm text-muted-foreground">{complaint.category.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Status History */}
          <Card>
            <CardHeader>
              <CardTitle>Status History</CardTitle>
              <CardDescription>Track the progress and updates of your complaint</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">Loading history...</div>
              ) : history.length === 0 ? (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No status updates yet. Your complaint is being processed.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {history.map((entry, index) => (
                    <div key={entry.id} className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                          {getStatusIcon(entry.new_status)}
                        </div>
                        {index < history.length - 1 && <div className="w-px h-8 bg-border ml-4 mt-2" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <Badge className={getStatusColor(entry.new_status)}>
                            {entry.new_status.replace("_", " ")}
                          </Badge>
                          <span className="text-sm text-muted-foreground">{formatDate(entry.created_at)}</span>
                        </div>
                        {entry.notes && <p className="text-sm text-muted-foreground mt-1">{entry.notes}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Next Steps */}
          <Card>
            <CardHeader>
              <CardTitle>What Happens Next?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {complaint.status === "pending" && (
                  <p className="text-muted-foreground">
                    Your complaint has been received and is waiting to be reviewed by our administrators. You will be
                    notified when the status changes.
                  </p>
                )}
                {complaint.status === "in_review" && (
                  <p className="text-muted-foreground">
                    Your complaint is currently being reviewed by our team. We are investigating the matter and will
                    provide updates as they become available.
                  </p>
                )}
                {complaint.status === "resolved" && (
                  <p className="text-muted-foreground">
                    Your complaint has been resolved. If you have any questions about the resolution or need further
                    assistance, please contact our support team.
                  </p>
                )}
                {complaint.status === "closed" && (
                  <p className="text-muted-foreground">
                    This complaint has been closed. If you need to reopen this issue or have additional concerns, please
                    submit a new complaint.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
