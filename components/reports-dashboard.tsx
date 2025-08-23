"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from "recharts"
import { Download, Calendar, TrendingUp, Clock, CheckCircle, AlertTriangle } from "lucide-react"

interface ReportData {
  statusDistribution: Array<{ name: string; value: number; color: string }>
  priorityDistribution: Array<{ name: string; value: number; color: string }>
  categoryDistribution: Array<{ name: string; value: number }>
  monthlyTrends: Array<{ month: string; complaints: number; resolved: number }>
  resolutionTimes: Array<{ category: string; avgDays: number }>
  recentMetrics: {
    totalComplaints: number
    pendingComplaints: number
    resolvedThisMonth: number
    avgResolutionTime: number
    satisfactionRate: number
  }
}

export function ReportsDashboard() {
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState("6months")
  const supabase = createClient()

  useEffect(() => {
    fetchReportData()
  }, [timeRange])

  const fetchReportData = async () => {
    try {
      setLoading(true)

      // Calculate date range
      const endDate = new Date()
      const startDate = new Date()
      switch (timeRange) {
        case "1month":
          startDate.setMonth(endDate.getMonth() - 1)
          break
        case "3months":
          startDate.setMonth(endDate.getMonth() - 3)
          break
        case "6months":
          startDate.setMonth(endDate.getMonth() - 6)
          break
        case "1year":
          startDate.setFullYear(endDate.getFullYear() - 1)
          break
        default:
          startDate.setMonth(endDate.getMonth() - 6)
      }

      // Fetch complaints data
      const { data: complaints, error: complaintsError } = await supabase
        .from("complaints")
        .select(
          `
          *,
          category:complaint_categories(name)
        `,
        )
        .gte("created_at", startDate.toISOString())
        .lte("created_at", endDate.toISOString())

      if (complaintsError) throw complaintsError

      // Process data for reports
      const processedData = processReportData(complaints || [], startDate, endDate)
      setReportData(processedData)
    } catch (error) {
      console.error("Error fetching report data:", error)
    } finally {
      setLoading(false)
    }
  }

  const processReportData = (complaints: any[], startDate: Date, endDate: Date): ReportData => {
    // Status distribution
    const statusCounts = complaints.reduce((acc, complaint) => {
      acc[complaint.status] = (acc[complaint.status] || 0) + 1
      return acc
    }, {})

    const statusDistribution = [
      { name: "Pending", value: statusCounts.pending || 0, color: "#fbbf24" },
      { name: "In Review", value: statusCounts.in_review || 0, color: "#3b82f6" },
      { name: "Resolved", value: statusCounts.resolved || 0, color: "#10b981" },
      { name: "Closed", value: statusCounts.closed || 0, color: "#6b7280" },
    ]

    // Priority distribution
    const priorityCounts = complaints.reduce((acc, complaint) => {
      acc[complaint.priority] = (acc[complaint.priority] || 0) + 1
      return acc
    }, {})

    const priorityDistribution = [
      { name: "Low", value: priorityCounts.low || 0, color: "#10b981" },
      { name: "Medium", value: priorityCounts.medium || 0, color: "#fbbf24" },
      { name: "High", value: priorityCounts.high || 0, color: "#f97316" },
      { name: "Urgent", value: priorityCounts.urgent || 0, color: "#ef4444" },
    ]

    // Category distribution
    const categoryCounts = complaints.reduce((acc, complaint) => {
      const categoryName = complaint.category?.name || "Uncategorized"
      acc[categoryName] = (acc[categoryName] || 0) + 1
      return acc
    }, {})

    const categoryDistribution = Object.entries(categoryCounts).map(([name, value]) => ({
      name,
      value: value as number,
    }))

    // Monthly trends
    const monthlyData = {}
    complaints.forEach((complaint) => {
      const month = new Date(complaint.created_at).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
      })
      if (!monthlyData[month]) {
        monthlyData[month] = { complaints: 0, resolved: 0 }
      }
      monthlyData[month].complaints++
      if (complaint.status === "resolved" || complaint.status === "closed") {
        monthlyData[month].resolved++
      }
    })

    const monthlyTrends = Object.entries(monthlyData).map(([month, data]: [string, any]) => ({
      month,
      complaints: data.complaints,
      resolved: data.resolved,
    }))

    // Resolution times by category
    const resolutionData = {}
    complaints
      .filter((c) => c.resolved_at)
      .forEach((complaint) => {
        const categoryName = complaint.category?.name || "Uncategorized"
        const createdAt = new Date(complaint.created_at)
        const resolvedAt = new Date(complaint.resolved_at)
        const daysDiff = Math.ceil((resolvedAt.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24))

        if (!resolutionData[categoryName]) {
          resolutionData[categoryName] = { total: 0, count: 0 }
        }
        resolutionData[categoryName].total += daysDiff
        resolutionData[categoryName].count++
      })

    const resolutionTimes = Object.entries(resolutionData).map(([category, data]: [string, any]) => ({
      category,
      avgDays: Math.round(data.total / data.count),
    }))

    // Recent metrics
    const totalComplaints = complaints.length
    const pendingComplaints = complaints.filter((c) => c.status === "pending").length
    const resolvedThisMonth = complaints.filter((c) => {
      const resolvedDate = c.resolved_at ? new Date(c.resolved_at) : null
      const thisMonth = new Date()
      thisMonth.setDate(1)
      return resolvedDate && resolvedDate >= thisMonth
    }).length

    const resolvedComplaints = complaints.filter((c) => c.resolved_at)
    const avgResolutionTime = resolvedComplaints.length
      ? Math.round(
          resolvedComplaints.reduce((acc, c) => {
            const created = new Date(c.created_at)
            const resolved = new Date(c.resolved_at)
            return acc + (resolved.getTime() - created.getTime()) / (1000 * 60 * 60 * 24)
          }, 0) / resolvedComplaints.length,
        )
      : 0

    const recentMetrics = {
      totalComplaints,
      pendingComplaints,
      resolvedThisMonth,
      avgResolutionTime,
      satisfactionRate: 85, // This would come from a satisfaction survey system
    }

    return {
      statusDistribution,
      priorityDistribution,
      categoryDistribution,
      monthlyTrends,
      resolutionTimes,
      recentMetrics,
    }
  }

  const exportReport = () => {
    if (!reportData) return

    const csvContent = [
      ["Metric", "Value"],
      ["Total Complaints", reportData.recentMetrics.totalComplaints],
      ["Pending Complaints", reportData.recentMetrics.pendingComplaints],
      ["Resolved This Month", reportData.recentMetrics.resolvedThisMonth],
      ["Average Resolution Time (days)", reportData.recentMetrics.avgResolutionTime],
      [""],
      ["Status Distribution"],
      ...reportData.statusDistribution.map((item) => [item.name, item.value]),
      [""],
      ["Priority Distribution"],
      ...reportData.priorityDistribution.map((item) => [item.name, item.value]),
      [""],
      ["Category Distribution"],
      ...reportData.categoryDistribution.map((item) => [item.name, item.value]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `complaint-report-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12 text-muted-foreground">Loading reports...</div>
      </div>
    )
  }

  if (!reportData) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12 text-muted-foreground">No data available for reports.</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                Reports & Analytics
              </CardTitle>
              <CardDescription>Comprehensive insights into complaint system performance</CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1month">Last Month</SelectItem>
                  <SelectItem value="3months">Last 3 Months</SelectItem>
                  <SelectItem value="6months">Last 6 Months</SelectItem>
                  <SelectItem value="1year">Last Year</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={exportReport} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Complaints</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reportData.recentMetrics.totalComplaints}</div>
            <p className="text-xs text-muted-foreground">In selected period</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reportData.recentMetrics.pendingComplaints}</div>
            <p className="text-xs text-muted-foreground">Awaiting review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved This Month</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reportData.recentMetrics.resolvedThisMonth}</div>
            <p className="text-xs text-muted-foreground">Successfully closed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Resolution Time</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reportData.recentMetrics.avgResolutionTime}</div>
            <p className="text-xs text-muted-foreground">Days to resolve</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Satisfaction Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reportData.recentMetrics.satisfactionRate}%</div>
            <p className="text-xs text-muted-foreground">Student satisfaction</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Status Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Status Distribution</CardTitle>
                <CardDescription>Current status of all complaints</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={reportData.statusDistribution}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {reportData.statusDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Priority Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Priority Distribution</CardTitle>
                <CardDescription>Breakdown by complaint priority</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={reportData.priorityDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#15803d" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Trends</CardTitle>
              <CardDescription>Complaint submissions and resolutions over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={reportData.monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="complaints" stackId="1" stroke="#15803d" fill="#15803d" />
                  <Area type="monotone" dataKey="resolved" stackId="2" stroke="#10b981" fill="#10b981" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Complaints by Category</CardTitle>
              <CardDescription>Distribution of complaints across different categories</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={reportData.categoryDistribution} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={120} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#15803d" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Resolution Time by Category</CardTitle>
              <CardDescription>Average days to resolve complaints by category</CardDescription>
            </CardHeader>
            <CardContent>
              {reportData.resolutionTimes.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={reportData.resolutionTimes}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${value} days`, "Average Resolution Time"]} />
                    <Bar dataKey="avgDays" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Clock className="w-12 h-12 mx-auto mb-4" />
                  <p>No resolution data available yet.</p>
                  <p className="text-sm">Data will appear once complaints are resolved.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
