
-- Add tutorial_completed field to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS tutorial_completed BOOLEAN DEFAULT FALSE;

-- Add comment
COMMENT ON COLUMN profiles.tutorial_completed IS 'Indicates if user has completed the onboarding tutorial';
