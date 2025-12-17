-- Enable Row Level Security on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE websites ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Add owner_id to organizations to link to auth.users
-- This allows us to know who owns the organization
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id);

-- 1. Policies for Organizations
-- Allow authenticated users to create organizations
CREATE POLICY "Users can create organizations" ON organizations
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

-- Allow users to view organizations they own
CREATE POLICY "Users can view their own organizations" ON organizations
  FOR SELECT USING (auth.uid() = owner_id);

-- Allow users to update distinct organizations they own
CREATE POLICY "Users can update their own organizations" ON organizations
  FOR UPDATE USING (auth.uid() = owner_id);

-- Allow users to delete organizations they own
CREATE POLICY "Users can delete their own organizations" ON organizations
  FOR DELETE USING (auth.uid() = owner_id);


-- 2. Policies for Websites
-- Users can access websites if they own the organization
CREATE POLICY "Users can view websites of their organizations" ON websites
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM organizations
      WHERE organizations.id = websites.organization_id
      AND organizations.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert websites for their organizations" ON websites
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM organizations
      WHERE organizations.id = organization_id
      AND organizations.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can update websites of their organizations" ON websites
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM organizations
      WHERE organizations.id = websites.organization_id
      AND organizations.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete websites of their organizations" ON websites
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM organizations
      WHERE organizations.id = websites.organization_id
      AND organizations.owner_id = auth.uid()
    )
  );


-- 3. Policies for Integrations
-- Users can access integrations if they own the website's organization
CREATE POLICY "Users can view integrations" ON integrations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM websites
      JOIN organizations ON websites.organization_id = organizations.id
      WHERE websites.id = integrations.website_id
      AND organizations.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert integrations" ON integrations
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM websites
      JOIN organizations ON websites.organization_id = organizations.id
      WHERE websites.id = website_id
      AND organizations.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can update integrations" ON integrations
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM websites
      JOIN organizations ON websites.organization_id = organizations.id
      WHERE websites.id = integrations.website_id
      AND organizations.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete integrations" ON integrations
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM websites
      JOIN organizations ON websites.organization_id = organizations.id
      WHERE websites.id = integrations.website_id
      AND organizations.owner_id = auth.uid()
    )
  );


-- 4. Create a public profiles table to verify user data safely
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Trigger to create profile on signup
-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger calling the function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
