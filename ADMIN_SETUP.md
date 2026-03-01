# Admin Setup Instructions

## First User Registration

The first user to register on the platform will automatically become an **administrator**.

### Steps to Create Admin Account:

1. Start the application
2. Navigate to the login page
3. Click on the "Sign Up" tab
4. Enter your desired username (letters, numbers, and underscores only)
5. Enter a password (minimum 6 characters)
6. Click "Sign Up"

**Important:** The very first account created will have admin privileges automatically. All subsequent registrations will be regular users.

### Admin Capabilities:

- Access to Admin Panel (visible in sidebar after login)
- View all registered users
- Change user roles (promote users to admin or demote to regular user)
- Full access to all system features

### Regular User Registration:

After the first admin account is created, all new users will register as regular users with the following access:
- Dashboard
- Fabric Inventory (their own)
- AI Recommendations
- Production Tracking
- Weekly Reports

Admins can promote regular users to admin status through the Admin Panel.

## Authentication Details:

- **Method:** Username + Password
- **Email Verification:** Disabled (for smooth user experience)
- **Username Format:** Letters, numbers, and underscores only
- **Password Requirement:** Minimum 6 characters
- **Backend:** Supabase Auth with PostgreSQL

## Security Notes:

- Each user has isolated data (Row Level Security enabled)
- Admins can view and manage all users but respect data privacy
- First user becomes admin automatically - ensure you create this account first
