"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Search, Shield, Download, Calendar, User, Activity } from "lucide-react"

interface AuditLog {
  id: string
  user_id: string
  action: string
  resource_type: string
  resource_id: string
  details: any
  ip_address: string
  user_agent: string
  created_at: string
  user: {
    full_name: string
    email: string
    role: string
  } | null
}

export function AuditLogs() {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [filteredLogs, setFilteredLogs] = useState<AuditLog[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [actionFilter, setActionFilter] = useState("all")
  const [resourceFilter, setResourceFilter] = useState("all")
  const [timeRange, setTimeRange] = useState("7days")
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchAuditLogs()
  }, [timeRange])

  useEffect(() => {
    filterLogs()
  }, [auditLogs, searchTerm, actionFilter, resourceFilter])

  const fetchAuditLogs = async () => {
    try {
      setLoading(true)

      // Calculate date range
      const endDate = new Date()
      const startDate = new Date()
      switch (timeRange) {
        case "1day":
          startDate.setDate(endDate.getDate() - 1)
          break
        case "7days":
          startDate.setDate(endDate.getDate() - 7)
          break
        case "30days":
          startDate.setDate(endDate.getDate() - 30)
          break
        case "90days":
          startDate.setDate(endDate.getDate() - 90)
          break
        default:
          startDate.setDate(endDate.getDate() - 7)
      }

      const { data, error } = await supabase
        .from("audit_logs")
        .select(
          `
          *,
          user:profiles(full_name, email, role)
        `,
        )
        .gte("created_at", startDate.toISOString())
        .lte("created_at", endDate.toISOString())
        .order("created_at", { ascending: false })
        .limit(500)

      if (error) throw error
      setAuditLogs(data || [])
    } catch (error) {
      console.error("Error fetching audit logs:", error)
    } finally {
      setLoading(false)
    }
  }

  const filterLogs = () => {
    let filtered = auditLogs

    if (searchTerm) {
      filtered = filtered.filter(
        (log) =>
          log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.user?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.resource_type.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (actionFilter !== "all") {
      filtered = filtered.filter((log) => log.action === actionFilter)
    }

    if (resourceFilter !== "all") {
      filtered = filtered.filter((log) => log.resource_type === resourceFilter)
    }

    setFilteredLogs(filtered)
  }

  const exportLogs = () => {
    const csvContent = [
      ["Timestamp", "User", "Email", "Action", "Resource Type", "Resource ID", "IP Address"],
      ...filteredLogs.map((log) => [
        new Date(log.created_at).toLocaleString(),
        log.user?.full_name || "System",
        log.user?.email || "",
        log.action,
        log.resource_type,
        log.resource_id || "",
        log.ip_address || "",
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `audit-logs-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const getActionColor = (action: string) => {
    switch (action) {
      case "complaint_submitted":
        return "bg-blue-100 text-blue-800"
      case "complaint_status_updated":
        return "bg-yellow-100 text-yellow-800"
      case "user_login":
        return "bg-green-100 text-green-800"
      case "user_logout":
        return "bg-gray-100 text-gray-800"
      case "category_created":
      case "category_updated":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getActionIcon = (action: string) => {
    switch (action) {
      case "complaint_submitted":
      case "complaint_status_updated":
        return <Activity className="w-3 h-3" />
      case "user_login":
      case "user_logout":
        return <User className="w-3 h-3" />
      default:
        return <Shield className="w-3 h-3" />
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
  }

  const getUniqueActions = () => {
    const actions = [...new Set(auditLogs.map((log) => log.action))]
    return actions.sort()
  }

  const getUniqueResourceTypes = () => {
    const resourceTypes = [...new Set(auditLogs.map((log) => log.resource_type))]
    return resourceTypes.sort()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Audit Logs
              </CardTitle>
              <CardDescription>System activity and security audit trail</CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1day">Last Day</SelectItem>
                  <SelectItem value="7days">Last Week</SelectItem>
                  <SelectItem value="30days">Last Month</SelectItem>
                  <SelectItem value="90days">Last 3 Months</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={exportLogs} variant="outline" disabled={filteredLogs.length === 0}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Logs</CardTitle>
          <CardDescription>Search and filter audit log entries</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={actionFilter} onValueChange={setActionFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by action" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                {getUniqueActions().map((action) => (
                  <SelectItem key={action} value={action}>
                    {action.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={resourceFilter} onValueChange={setResourceFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by resource" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Resources</SelectItem>
                {getUniqueResourceTypes().map((resourceType) => (
                  <SelectItem key={resourceType} value={resourceType}>
                    {resourceType.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="text-sm text-muted-foreground flex items-center">
              <Calendar className="w-4 h-4 mr-1" />
              {filteredLogs.length} entries
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Logs List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading audit logs...</div>
        ) : filteredLogs.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Shield className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No audit logs found</h3>
              <p className="text-muted-foreground">
                {searchTerm || actionFilter !== "all" || resourceFilter !== "all"
                  ? "Try adjusting your filters to see more results."
                  : "No audit logs available for the selected time period."}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredLogs.map((log) => (
            <Card key={log.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <Badge className={getActionColor(log.action)}>
                        {getActionIcon(log.action)}
                        <span className="ml-1">
                          {log.action.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                        </span>
                      </Badge>
                      <span className="text-sm text-muted-foreground">{formatDate(log.created_at)}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="font-medium">User:</span>
                        <p className="text-muted-foreground">
                          {log.user ? `${log.user.full_name} (${log.user.email})` : "System"}
                        </p>
                      </div>
                      <div>
                        <span className="font-medium">Resource:</span>
                        <p className="text-muted-foreground">
                          {log.resource_type.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                          {log.resource_id && ` (${log.resource_id.slice(0, 8)}...)`}
                        </p>
                      </div>
                      <div>
                        <span className="font-medium">IP Address:</span>
                        <p className="text-muted-foreground">{log.ip_address || "N/A"}</p>
                      </div>
                      <div>
                        <span className="font-medium">Role:</span>
                        <p className="text-muted-foreground">
                          {log.user?.role?.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()) || "N/A"}
                        </p>
                      </div>
                    </div>

                    {log.details && Object.keys(log.details).length > 0 && (
                      <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                        <span className="font-medium text-sm">Details:</span>
                        <pre className="text-xs text-muted-foreground mt-1 whitespace-pre-wrap">
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
