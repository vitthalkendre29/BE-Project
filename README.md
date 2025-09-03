# Student Complaint System

A comprehensive web application for managing student complaints with privacy protection, role-based access control, and administrative oversight. Built with Next.js, Supabase, and modern web technologies.

## 🏗️ Architecture Overview

### Frontend Architecture
- **Framework**: Next.js 14+ with App Router
- **UI Library**: shadcn/ui components with Tailwind CSS v4
- **State Management**: React hooks with Supabase real-time subscriptions
- **Authentication**: Supabase Auth with JWT tokens
- **Styling**: Tailwind CSS with custom design tokens
- **Charts**: Recharts for data visualization
- **Icons**: Lucide React icons

### Backend Architecture
- **Database**: Supabase (PostgreSQL) with Row Level Security (RLS)
- **Authentication**: Supabase Auth with email verification
- **API**: Next.js API routes with server actions
- **Real-time**: Supabase real-time subscriptions
- **Security**: JWT tokens, RLS policies, audit logging

## 📁 Project Structure

\`\`\`
student-complaint-system/
├── app/                          # Next.js App Router
│   ├── auth/                     # Authentication pages
│   │   ├── login/page.tsx        # Login page
│   │   ├── sign-up/page.tsx      # Registration page
│   │   ├── sign-up-success/      # Email verification success
│   │   └── error/page.tsx        # Auth error handling
│   ├── dashboard/page.tsx        # Student dashboard
│   ├── admin/page.tsx           # Admin dashboard
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Landing page
│   └── globals.css              # Global styles
├── components/                   # React components
│   ├── ui/                      # shadcn/ui components
│   ├── admin-dashboard.tsx      # Admin interface
│   ├── student-dashboard.tsx    # Student interface
│   ├── complaint-form.tsx       # Complaint submission
│   ├── complaint-details.tsx    # Complaint viewing
│   ├── admin-complaint-details.tsx # Admin complaint management
│   ├── reports-dashboard.tsx    # Analytics & reporting
│   ├── audit-logs.tsx          # Audit log viewer
│   ├── user-management.tsx     # User administration
│   └── category-management.tsx  # Category administration
├── lib/                         # Utility libraries
│   ├── supabase/               # Supabase configuration
│   │   ├── client.ts           # Client-side Supabase
│   │   ├── server.ts           # Server-side Supabase
│   │   └── middleware.ts       # Auth middleware
│   ├── utils.ts                # Utility functions
│   └── audit-logger.ts         # Audit logging utilities
├── scripts/                     # Database scripts
│   ├── 001_create_database_schema.sql # Initial schema
│   └── 002_seed_initial_data.sql      # Sample data
├── middleware.ts                # Next.js middleware
└── package.json                # Dependencies
\`\`\`

## 🗄️ Database Schema

### Core Tables
- **users**: User profiles with role-based access (student/admin)
- **categories**: Complaint categories (Academic, Facilities, etc.)
- **complaints**: Main complaint records with pseudonym protection
- **complaint_history**: Status change tracking
- **audit_logs**: Complete audit trail for all actions

### Key Features
- **Row Level Security (RLS)**: Database-level security policies
- **Pseudonym Protection**: Auto-generated pseudonyms for privacy
- **Audit Logging**: Complete action tracking for compliance
- **Status Management**: Workflow-based complaint lifecycle

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account

### Installation

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd student-complaint-system
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Set up Supabase Integration**
   - Go to Project Settings in v0
   - Add Supabase integration
   - Environment variables will be automatically configured

4. **Run database setup scripts**
   - Execute `scripts/001_create_database_schema.sql` in v0
   - Execute `scripts/002_seed_initial_data.sql` in v0

5. **Start development server**
   \`\`\`bash
   npm run dev
   \`\`\`

6. **Open application**
   - Navigate to `http://localhost:3000`

## 👥 User Roles & Access

### Student Role
- **Registration**: Self-registration with email verification
- **Complaint Submission**: Submit complaints with category selection
- **Privacy Protection**: Automatic pseudonym generation
- **Status Tracking**: Real-time complaint status updates
- **History Viewing**: Complete complaint history and notes

### Admin Role
- **User Management**: View and manage all registered users
- **Complaint Management**: Review, update, and resolve complaints
- **Category Management**: Create and manage complaint categories
- **Reporting**: Access to analytics and system reports
- **Audit Logs**: View complete system audit trail

## 📝 How to Use the System

### For Students

#### 1. Account Registration
1. Visit the homepage at `/`
2. Click "Get Started" or "Create Account"
3. Fill out the registration form:
   - Full Name
   - Email Address
   - Password (minimum 8 characters)
   - Student ID
   - Department
4. Click "Create Account"
5. **Email Verification Required**: Check your email for verification link
6. Click the verification link to activate your account

#### 2. Signing In
1. Go to `/auth/login`
2. Enter your email and password
3. Click "Sign In"
4. You'll be redirected to your dashboard

#### 3. Submitting a Complaint
1. From your dashboard, click "Submit New Complaint"
2. Fill out the complaint form:
   - **Title**: Brief description of the issue
   - **Category**: Select appropriate category (Academic, Facilities, etc.)
   - **Priority**: Choose priority level (Low, Medium, High, Critical)
   - **Description**: Detailed explanation of the complaint
3. Click "Submit Complaint"
4. **Privacy Protection**: A pseudonym is automatically generated
5. You'll receive a complaint ID for tracking

#### 4. Tracking Complaints
1. View all your complaints on the dashboard
2. Click on any complaint to see detailed information
3. Track status changes: Submitted → Under Review → In Progress → Resolved
4. View admin notes and updates
5. See complete history of status changes

### For Administrators

#### 1. Admin Access
- Admin accounts are created by system administrators
- Use the same login process at `/auth/login`
- Admin dashboard is accessible at `/admin`

#### 2. Managing Complaints
1. **View All Complaints**: See system-wide complaint overview
2. **Filter & Search**: Use filters to find specific complaints
3. **Update Status**: Change complaint status and add notes
4. **Priority Management**: Adjust complaint priorities
5. **Resolution**: Mark complaints as resolved with final notes

#### 3. User Management
1. Access "Users" tab in admin dashboard
2. View all registered users
3. See user statistics and activity
4. Manage user accounts as needed

#### 4. System Reports
1. Access "Reports" tab for analytics
2. View complaint trends and statistics
3. Generate reports by date range
4. Export data for external analysis

#### 5. Audit Logs
1. Access "Audit Logs" tab
2. View complete system activity log
3. Filter by user, action, or date
4. Ensure compliance and security monitoring

## 🔐 Security Features

### Privacy Protection
- **Pseudonym Generation**: Automatic pseudonym creation for each complaint
- **Data Encryption**: All sensitive data encrypted in transit and at rest
- **Access Control**: Role-based permissions with RLS policies

### Authentication Security
- **Email Verification**: Required for all new accounts
- **JWT Tokens**: Secure session management
- **Password Requirements**: Minimum 8 characters with complexity rules
- **Session Management**: Automatic token refresh and secure logout

### Audit & Compliance
- **Complete Audit Trail**: All actions logged with timestamps
- **User Activity Tracking**: Monitor system usage and access
- **Data Integrity**: Database constraints and validation
- **Backup & Recovery**: Automated database backups

## 🛠️ Development

### Tech Stack Details
- **Next.js 14+**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS v4**: Utility-first styling
- **Supabase**: Backend-as-a-Service with PostgreSQL
- **shadcn/ui**: Modern component library
- **Recharts**: Data visualization library

### Key Dependencies
\`\`\`json
{
  "next": "^14.0.0",
  "react": "^18.0.0",
  "typescript": "^5.0.0",
  "@supabase/supabase-js": "^2.0.0",
  "@supabase/ssr": "^0.0.0",
  "tailwindcss": "^4.0.0",
  "recharts": "^2.0.0",
  "lucide-react": "^0.0.0"
}
\`\`\`

### Environment Variables
The following environment variables are automatically configured through Supabase integration:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL`

### Development Commands
\`\`\`bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run type checking
npm run type-check

# Run linting
npm run lint
\`\`\`

## 📊 Features Overview

### Core Functionality
- ✅ User registration and authentication
- ✅ Role-based access control (Student/Admin)
- ✅ Complaint submission with categories
- ✅ Real-time status tracking
- ✅ Privacy protection with pseudonyms
- ✅ Administrative complaint management
- ✅ Comprehensive reporting and analytics
- ✅ Complete audit logging
- ✅ Email verification system
- ✅ Responsive design for all devices

### Advanced Features
- ✅ Interactive charts and visualizations
- ✅ Data export capabilities
- ✅ Advanced filtering and search
- ✅ Real-time notifications
- ✅ Category management
- ✅ User management tools
- ✅ Performance metrics tracking
- ✅ Security monitoring

## 🔧 Troubleshooting

### Common Issues

#### Email Verification Not Working
1. Check spam/junk folder
2. Verify Supabase email settings
3. Ensure `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` is set correctly

#### Database Connection Issues
1. Verify Supabase integration is properly configured
2. Check environment variables in Project Settings
3. Ensure database scripts have been executed

#### Authentication Problems
1. Clear browser cache and cookies
2. Check if email is verified
3. Verify user role is set correctly in database

#### Permission Errors
1. Ensure RLS policies are properly configured
2. Check user role assignments
3. Verify JWT token is valid

### Support
For technical support or issues:
1. Check the troubleshooting section above
2. Review audit logs for error details
3. Contact system administrator
4. Open support ticket at vercel.com/help

## 📈 System Monitoring

### Key Metrics
- **User Registration Rate**: Track new user signups
- **Complaint Volume**: Monitor complaint submission trends
- **Resolution Time**: Average time to resolve complaints
- **User Satisfaction**: Track complaint resolution success
- **System Performance**: Monitor response times and uptime

### Health Checks
- Database connectivity
- Authentication service status
- Email delivery functionality
- Real-time subscription health

## 🚀 Deployment

### Production Deployment
1. **Build the application**
   \`\`\`bash
   npm run build
   \`\`\`

2. **Deploy to Vercel**
   - Click "Publish" button in v0 interface
   - Or push to GitHub and connect to Vercel

3. **Configure Production Environment**
   - Set up production Supabase project
   - Configure email templates
   - Set up monitoring and alerts

### Environment Configuration
- **Development**: Uses local development URLs
- **Production**: Automatically configured through Vercel
- **Staging**: Optional staging environment setup

---

## 📄 License

This project is developed for educational and institutional use. Please ensure compliance with your organization's policies and applicable regulations regarding student data privacy and complaint management systems.

---

**Built with ❤️ using Next.js, Supabase, and modern web technologies**


Changes BY Vicky


-- 1. Drop the existing broken function and trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- 2. Create the fixed function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, student_id, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'student_id', NULL),
    COALESCE((NEW.raw_user_meta_data ->> 'role')::user_role, 'student')
  );
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'Failed to create profile for user %: %', NEW.email, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Recreate the trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. Fix the RLS policy to allow signup
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id OR auth.uid() IS NULL);

  -- Step 1: Drop all existing policies on profiles table
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can delete own profile" ON profiles;
DROP POLICY IF EXISTS "Enable read access for own profile" ON profiles;
DROP POLICY IF EXISTS "Enable insert for own profile" ON profiles;
DROP POLICY IF EXISTS "Enable update for own profile" ON profiles;
DROP POLICY IF EXISTS "Enable delete for own profile" ON profiles;

-- Drop any other policies that might exist (replace 'policy_name' with actual names)
-- You can check existing policies with: SELECT * FROM pg_policies WHERE tablename = 'profiles';

-- Step 2: Temporarily disable RLS to clear any cached policies
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- Step 3: Re-enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Step 4: Create simple, non-recursive policies
CREATE POLICY "Allow users to view own profile"
  ON profiles
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Allow users to insert own profile"
  ON profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Allow users to update own profile"
  ON profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Allow users to delete own profile"
  ON profiles
  FOR DELETE
  USING (auth.uid() = id);

-- Step 5: Grant necessary permissions
GRANT ALL ON profiles TO authenticated;
GRANT ALL ON profiles TO service_role;

-- Step 6: Test the policies (optional - you can run this to verify)
-- This should work without recursion errors:
-- SELECT * FROM profiles WHERE id = auth.uid();