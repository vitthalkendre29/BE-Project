-- Seed initial data for the student complaint system

-- Insert default complaint categories
INSERT INTO public.complaint_categories (name, description) VALUES
  ('Academic Issues', 'Problems related to courses, grading, or academic policies'),
  ('Facilities', 'Issues with campus facilities, maintenance, or accessibility'),
  ('Student Services', 'Problems with registration, financial aid, or student support'),
  ('Harassment/Discrimination', 'Reports of harassment, discrimination, or bias incidents'),
  ('Safety & Security', 'Campus safety concerns or security issues'),
  ('Technology', 'IT-related problems or system issues'),
  ('Food Services', 'Dining hall or food service complaints'),
  ('Housing', 'Dormitory or campus housing issues'),
  ('Transportation', 'Parking, shuttle, or transportation concerns'),
  ('Other', 'General complaints that don''t fit other categories')

ON CONFLICT (name) DO NOTHING;

-- Create a default admin user (this would typically be done through the application)
-- Note: This is just for demonstration - in production, admin accounts should be created through proper channels
