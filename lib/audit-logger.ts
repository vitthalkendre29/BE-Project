import { createClient } from "@/lib/supabase/server"

interface AuditLogData {
  action: string
  resource_type: string
  resource_id?: string
  details?: any
  ip_address?: string
  user_agent?: string
}

export async function logAuditEvent(userId: string, data: AuditLogData) {
  try {
    const supabase = await createClient()

    const { error } = await supabase.from("audit_logs").insert({
      user_id: userId,
      action: data.action,
      resource_type: data.resource_type,
      resource_id: data.resource_id,
      details: data.details,
      ip_address: data.ip_address,
      user_agent: data.user_agent,
    })

    if (error) {
      console.error("Failed to log audit event:", error)
    }
  } catch (error) {
    console.error("Error logging audit event:", error)
  }
}

// Common audit actions
export const AUDIT_ACTIONS = {
  // Authentication
  USER_LOGIN: "user_login",
  USER_LOGOUT: "user_logout",
  USER_SIGNUP: "user_signup",

  // Complaints
  COMPLAINT_SUBMITTED: "complaint_submitted",
  COMPLAINT_STATUS_UPDATED: "complaint_status_updated",
  COMPLAINT_VIEWED: "complaint_viewed",

  // Categories
  CATEGORY_CREATED: "category_created",
  CATEGORY_UPDATED: "category_updated",
  CATEGORY_DELETED: "category_deleted",

  // Admin actions
  USER_ROLE_CHANGED: "user_role_changed",
  SYSTEM_SETTINGS_UPDATED: "system_settings_updated",
} as const

export const RESOURCE_TYPES = {
  USER: "user",
  COMPLAINT: "complaint",
  CATEGORY: "category",
  SYSTEM: "system",
} as const
