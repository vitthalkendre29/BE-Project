// Updated Dashboard Page that handles RLS policy errors
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { StudentDashboard } from "@/components/student-dashboard"

export default async function DashboardPage() {
  try {
    const supabase = await createClient()

    console.log("🔍 Dashboard: Getting user...")
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    console.log("👤 User data:", user ? { id: user.id, email: user.email } : null)

    if (authError || !user) {
      console.log("🚫 No user found, redirecting to login")
      redirect("/auth/login")
    }

    // Try to get user profile with better error handling
    console.log("🔍 Dashboard: Fetching profile for user:", user.id)
    let profile = null
    let profileError = null

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single()

      profile = data
      profileError = error
    } catch (err) {
      console.error("💥 Unexpected error during profile fetch:", err)
      profileError = err
    }

    console.log("👤 Profile data:", profile)
    console.log("❌ Profile error:", profileError)

    // Handle RLS recursion error specifically
    if (profileError?.code === '42P17') {
      console.error("🔒 RLS Policy recursion detected! Fix required.")
      return (
        <div className="min-h-screen flex items-center justify-center bg-yellow-50">
          <div className="max-w-2xl p-8 bg-white rounded-lg shadow-lg">
            <h1 className="text-2xl font-bold text-red-600 mb-4">🔒 Database Policy Error</h1>
            <p className="text-gray-700 mb-6">
              There's an infinite recursion in your Row Level Security policies for the profiles table. 
              This needs to be fixed in your Supabase database.
            </p>
            
            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <h3 className="font-semibold mb-2">Quick Fix Steps:</h3>
              <ol className="list-decimal list-inside space-y-2 text-sm">
                <li>Go to your Supabase Dashboard → SQL Editor</li>
                <li>Run the SQL commands provided in the fix</li>
                <li>Refresh this page</li>
              </ol>
            </div>

            <details className="mb-6">
              <summary className="cursor-pointer font-semibold text-blue-600 hover:text-blue-800">
                Show SQL Fix Commands
              </summary>
              <pre className="bg-gray-900 text-green-400 p-4 rounded mt-2 text-xs overflow-x-auto">
{`-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

-- Disable and re-enable RLS
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create simple policies
CREATE POLICY "Allow users to view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Allow users to insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Allow users to update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);`}
              </pre>
            </details>

            <div className="flex space-x-4">
              <button
                onClick={() => window.location.reload()}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                🔄 Retry After Fix
              </button>
              <button
                onClick={() => window.location.href = "/auth/login"}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                ← Back to Login
              </button>
            </div>
          </div>
        </div>
      )
    }

    // Handle other profile errors or missing profile
    if (profileError || !profile) {
      if (profileError?.code === 'PGRST116') {
        // No profile found - create a temporary one
        console.log("📝 No profile found, using temporary profile")
        profile = {
          id: user.id,
          email: user.email || '',
          full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Student',
          student_id: `STU-${user.id.slice(0, 8).toUpperCase()}`,
          role: 'student',
          created_at: new Date().toISOString()
        }
      } else {
        // Other errors - show error page
        return (
          <div className="min-h-screen flex items-center justify-center bg-red-50">
            <div className="max-w-md p-8 bg-white rounded-lg shadow-lg text-center">
              <h1 className="text-2xl font-bold text-red-600 mb-4">Profile Error</h1>
              <p className="text-gray-600 mb-4">
                Error: {profileError?.message || 'Unknown error'}
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Code: {profileError?.code || 'Unknown'}
              </p>
              <button
                onClick={() => window.location.href = "/auth/login"}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                Return to Login
              </button>
            </div>
          </div>
        )
      }
    }

    // Redirect admins to admin dashboard
    if (profile?.role === "admin" || profile?.role === "super_admin") {
      console.log("👑 Admin user, redirecting to admin dashboard")
      redirect("/admin")
    }

    console.log("✅ Rendering StudentDashboard with:", {
      userId: user.id,
      profileRole: profile?.role,
      profileName: profile?.full_name
    })

    return <StudentDashboard user={user} profile={profile} />

  } catch (error) {
    console.error("💥 Dashboard page error:", error)
    
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50">
        <div className="max-w-md p-8 bg-white rounded-lg shadow-lg text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Dashboard Error</h1>
          <p className="text-gray-600 mb-4">
            {error instanceof Error ? error.message : "An unexpected error occurred"}
          </p>
          <button
            onClick={() => window.location.href = "/auth/login"}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Return to Login
          </button>
        </div>
      </div>
    )
  }
}