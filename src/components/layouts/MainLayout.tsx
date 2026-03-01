import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { 
  LayoutDashboard, 
  Package, 
  Users,
  Sparkles, 
  Scan,
  ClipboardList, 
  BarChart3, 
  Settings,
  Menu,
  Leaf,
  LogOut,
  User
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface MainLayoutProps {
  children: React.ReactNode;
}

const navigation = [
  { name: 'Dashboard', dataTour: 'sidebar-dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Fabric Inventory', dataTour: 'sidebar-inventory', href: '/inventory', icon: Package },
  { name: 'AI Fabric Scanner', dataTour: 'sidebar-ai-scanner', href: '/ai-scanner', icon: Scan },
  { name: 'Customers', dataTour: 'sidebar-customers', href: '/customers', icon: Users },
  { name: 'AI Recommendations', dataTour: 'sidebar-ai', href: '/recommendations', icon: Sparkles },
  { name: 'Production Tracking', dataTour: 'sidebar-production', href: '/production', icon: ClipboardList },
  { name: 'Weekly Reports', dataTour: 'sidebar-reports', href: '/reports', icon: BarChart3 },
];

function NavLinks({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const location = useLocation();
  const { profile } = useAuth();

  return (
    <nav className={cn('space-y-1', mobile ? 'px-2' : '')}>
      {navigation.map((item) => {
        const isActive = location.pathname === item.href;
        return (
          <Link
            key={item.name}
            to={item.href}
            onClick={onNavigate}
            data-tour={item.dataTour}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-sidebar-foreground hover:frosted-accent hover:text-sidebar-accent-foreground'
            )}
          >
            <item.icon className="w-5 h-5" />
            {item.name}
          </Link>
        );
      })}
      
      {profile?.role === 'admin' && (
        <Link
          to="/admin"
          onClick={onNavigate}
          className={cn(
            'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
            location.pathname === '/admin'
              ? 'bg-primary text-primary-foreground'
              : 'text-sidebar-foreground hover:frosted-accent hover:text-sidebar-accent-foreground'
          )}
        >
          <Settings className="w-5 h-5" />
          Admin Panel
        </Link>
      )}
    </nav>
  );
}

function Sidebar() {
  return (
    <div className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 frosted border-r border-sidebar-border">
      <div className="flex flex-col flex-1 min-h-0">
        <div className="flex items-center gap-2 h-16 px-6 border-b border-sidebar-border">
          <Leaf className="w-6 h-6 text-primary" />
          <span className="font-semibold text-sidebar-foreground">Fabric AI</span>
        </div>
        <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto scroll-modern px-3">
          <NavLinks />
        </div>
      </div>
    </div>
  );
}

function Header() {
  const { profile, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 mesh-gradient border-b border-border">
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        <div className="flex items-center gap-4">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <div className="flex items-center gap-2 h-16 px-6 border-b border-border">
                <Leaf className="w-6 h-6 text-primary" />
                <span className="font-semibold">Fabric AI</span>
              </div>
              <div className="py-4">
                <NavLinks mobile onNavigate={() => setMobileMenuOpen(false)} />
              </div>
            </SheetContent>
          </Sheet>
          
          <div className="hidden lg:block">
            <h1 className="text-lg font-semibold text-foreground">
              AI-Driven Fabric Optimization Platform
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <User className="w-4 h-4 text-muted-foreground" />
            <span className="text-foreground font-medium">
              {profile?.username || 'User'}
            </span>
            {profile?.role === 'admin' && (
              <span className="px-2 py-0.5 text-xs font-medium bg-primary text-primary-foreground rounded">
                Admin
              </span>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={signOut}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="min-h-screen mesh-gradient">
      <Sidebar />
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <Header />
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
