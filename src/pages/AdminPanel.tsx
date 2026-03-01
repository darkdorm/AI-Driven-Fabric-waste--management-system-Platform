import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getAllProfiles, updateProfile } from '@/db/api';
import type { Profile, UserRole } from '@/types/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Shield, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AdminPanel() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    
    if (profile.role !== 'admin') {
      toast({
        title: 'Access Denied',
        description: 'You do not have permission to access this page',
        variant: 'destructive',
      });
      navigate('/');
      return;
    }

    loadProfiles();
  }, [profile, navigate]);

  const loadProfiles = async () => {
    try {
      const data = await getAllProfiles();
      setProfiles(data);
    } catch (error) {
      console.error('Error loading profiles:', error);
      toast({
        title: 'Error',
        description: 'Failed to load user profiles',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    try {
      await updateProfile(userId, { role: newRole });
      toast({
        title: 'Success',
        description: 'User role updated successfully',
      });
      loadProfiles();
    } catch (error) {
      console.error('Error updating role:', error);
      toast({
        title: 'Error',
        description: 'Failed to update user role',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="section-modern mesh-gradient min-h-screen scroll-modern">
        <Skeleton className="h-8 w-64 bg-muted" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-24 bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  const adminCount = profiles.filter(p => p.role === 'admin').length;
  const userCount = profiles.filter(p => p.role === 'user').length;

  return (
    <div className="section-modern mesh-gradient min-h-screen scroll-modern">
      <div>
        <h1 className="text-display gradient-text sparkle text-modern">Admin Panel</h1>
        <p className="text-muted-foreground mt-1 text-lg fade-in delay-100">
          Manage users and system settings
        </p>
      </div>

      {/* Stats */}
      <div className="bento-grid gap-4 md:grid-cols-3">
        <Card className="glass-card rounded-modern elevation-3 hover-glow slide-in-up">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{profiles.length}</div>
            <p className="text-xs text-muted-foreground mt-1 text-lg fade-in delay-100">
              Registered accounts
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card rounded-modern elevation-3 hover-glow slide-in-up">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Administrators</CardTitle>
            <Shield className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{adminCount}</div>
            <p className="text-xs text-muted-foreground mt-1 text-lg fade-in delay-100">
              Admin accounts
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card rounded-modern elevation-3 hover-glow slide-in-up">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Regular Users</CardTitle>
            <Users className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-secondary">{userCount}</div>
            <p className="text-xs text-muted-foreground mt-1 text-lg fade-in delay-100">
              User accounts
            </p>
          </CardContent>
        </Card>
      </div>

      {/* User Management */}
      <Card className="glass-card rounded-modern elevation-3 hover-glow slide-in-up">
        <CardHeader>
          <CardTitle>User Management</CardTitle>
          <CardDescription>
            View and manage user roles and permissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {profiles.map((userProfile) => (
              <div
                key={userProfile.id}
                className="flex items-center justify-between p-4 rounded-lg border border-border bg-card"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-medium text-primary">
                      {userProfile.username?.charAt(0).toUpperCase() || 'U'}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-foreground">
                      {userProfile.username || 'Unknown User'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {userProfile.email || 'No email'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Badge variant={userProfile.role === 'admin' ? 'default' : 'secondary'}>
                    {userProfile.role}
                  </Badge>
                  
                  {userProfile.id !== profile?.id && (
                    <Select
                      value={userProfile.role}
                      onValueChange={(value) => handleRoleChange(userProfile.id, value as UserRole)}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user">User</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                  
                  {userProfile.id === profile?.id && (
                    <span className="text-sm text-muted-foreground">(You)</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* System Info */}
      <Card className="glass-card rounded-modern elevation-3 hover-glow slide-in-up">
        <CardHeader>
          <CardTitle>System Information</CardTitle>
          <CardDescription>
            Platform details and configuration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Platform Name</span>
              <span className="font-medium text-foreground">AI-Driven Fabric Optimization Platform</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Version</span>
              <span className="font-medium text-foreground">1.0.0</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Authentication</span>
              <span className="font-medium text-foreground">Username + Password</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted-foreground">Database</span>
              <span className="font-medium text-foreground">Supabase PostgreSQL</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
