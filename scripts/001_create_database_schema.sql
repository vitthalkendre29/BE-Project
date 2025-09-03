  -- Student Complaint System Database Schema
  -- Based on the technical specification requirements

  -- Enable UUID extension
  CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

  -- Create enum types for complaint status and priority
  CREATE TYPE complaint_status AS ENUM ('pending', 'in_review', 'resolved', 'closed');
  CREATE TYPE complaint_priority AS ENUM ('low', 'medium', 'high', 'urgent');
  CREATE TYPE user_role AS ENUM ('student', 'admin', 'super_admin');

  -- Create profiles table that references auth.users
  CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    student_id TEXT UNIQUE, -- For students only
    role user_role NOT NULL DEFAULT 'student',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );

  -- Create complaint categories table
  CREATE TABLE IF NOT EXISTS public.complaint_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );

  -- Create complaints table
  CREATE TABLE IF NOT EXISTS public.complaints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category_id UUID REFERENCES public.complaint_categories(id),
    status complaint_status DEFAULT 'pending',
    priority complaint_priority DEFAULT 'medium',
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    assigned_admin_id UUID REFERENCES public.profiles(id),
    pseudonym TEXT NOT NULL, -- Generated pseudonym for privacy
    is_anonymous BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE
  );

  -- Create complaint history table for tracking status changes
  CREATE TABLE IF NOT EXISTS public.complaint_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
    previous_status complaint_status,
    new_status complaint_status NOT NULL,
    changed_by UUID REFERENCES public.profiles(id),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );

  -- Create audit log table for system-wide logging
  CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id),
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id UUID,
    details JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );

  -- Enable Row Level Security on all tables
  ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
  ALTER TABLE public.complaint_categories ENABLE ROW LEVEL SECURITY;
  ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
  ALTER TABLE public.complaint_history ENABLE ROW LEVEL SECURITY;
  ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

  -- RLS Policies for profiles
  CREATE POLICY "Users can view their own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

  CREATE POLICY "Users can update their own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

  CREATE POLICY "Users can insert their own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

  CREATE POLICY "Admins can view all profiles" ON public.profiles
    FOR SELECT USING (
      EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
      )
    );

  -- RLS Policies for complaint categories
  CREATE POLICY "Anyone can view active categories" ON public.complaint_categories
    FOR SELECT USING (is_active = TRUE);

  CREATE POLICY "Admins can manage categories" ON public.complaint_categories
    FOR ALL USING (
      EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
      )
    );

  -- RLS Policies for complaints
  CREATE POLICY "Students can view their own complaints" ON public.complaints
    FOR SELECT USING (student_id = auth.uid());

  CREATE POLICY "Students can insert their own complaints" ON public.complaints
    FOR INSERT WITH CHECK (student_id = auth.uid());

  CREATE POLICY "Students can update their own pending complaints" ON public.complaints
    FOR UPDATE USING (student_id = auth.uid() AND status = 'pending');

  CREATE POLICY "Admins can view all complaints" ON public.complaints
    FOR SELECT USING (
      EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
      )
    );

  CREATE POLICY "Admins can update complaints" ON public.complaints
    FOR UPDATE USING (
      EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
      )
    );

  -- RLS Policies for complaint history
  CREATE POLICY "Students can view history of their complaints" ON public.complaint_history
    FOR SELECT USING (
      EXISTS (
        SELECT 1 FROM public.complaints 
        WHERE id = complaint_id AND student_id = auth.uid()
      )
    );

  CREATE POLICY "Admins can view all complaint history" ON public.complaint_history
    FOR SELECT USING (
      EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
      )
    );

  CREATE POLICY "System can insert complaint history" ON public.complaint_history
    FOR INSERT WITH CHECK (TRUE);

  -- RLS Policies for audit logs
  CREATE POLICY "Admins can view audit logs" ON public.audit_logs
    FOR SELECT USING (
      EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
      )
    );

  CREATE POLICY "System can insert audit logs" ON public.audit_logs
    FOR INSERT WITH CHECK (TRUE);

  -- Create function to generate pseudonyms
  CREATE OR REPLACE FUNCTION generate_pseudonym()
  RETURNS TEXT AS $$
  DECLARE
    adjectives TEXT[] := ARRAY['Anonymous', 'Concerned', 'Worried', 'Hopeful', 'Dedicated', 'Thoughtful', 'Caring', 'Responsible'];
    nouns TEXT[] := ARRAY['Student', 'Learner', 'Scholar', 'Pupil', 'Individual', 'Person', 'Member', 'Participant'];
    random_number INTEGER;
  BEGIN
    random_number := floor(random() * 1000 + 1)::INTEGER;
    RETURN adjectives[floor(random() * array_length(adjectives, 1) + 1)] || ' ' || 
          nouns[floor(random() * array_length(nouns, 1) + 1)] || ' ' || 
          random_number::TEXT;
  END;
  $$ LANGUAGE plpgsql;

  -- Create function to handle new user registration
  CREATE OR REPLACE FUNCTION public.handle_new_user()
  RETURNS TRIGGER AS $$
  BEGIN
    INSERT INTO public.profiles (id, email, full_name, role)
    VALUES (
      NEW.id,
      NEW.email,
      COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
      COALESCE((NEW.raw_user_meta_data ->> 'role')::user_role, 'student')
    );
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql SECURITY DEFINER;

  -- Create trigger for new user registration
  DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
  CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

  -- Create function to update timestamps
  CREATE OR REPLACE FUNCTION update_updated_at_column()
  RETURNS TRIGGER AS $$
  BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql;

  -- Create triggers for updated_at timestamps
  CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

  CREATE TRIGGER update_complaints_updated_at BEFORE UPDATE ON public.complaints
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
