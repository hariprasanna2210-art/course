import { Switch, Route, Link, useLocation } from "wouter";
import { LayoutDashboard, Users, GraduationCap, ClipboardList, Menu, User } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

// Pages (will create these)
import Companies from "./pages/Companies";
import Courses from "./pages/Courses";
import SessionsLog from "./pages/SessionsLog";
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";

const SidebarItem = ({ href, icon: Icon, label, active, onClick }: any) => (
  <Link 
    href={href}
    onClick={onClick}
    className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors mb-1",
      active 
        ? "bg-primary text-primary-foreground shadow-md" 
        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
    )}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </Link>
);

const Sidebar = ({ open, setOpen }: any) => {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/companies", icon: Users, label: "Companies" },
    { href: "/courses", icon: GraduationCap, label: "Courses" },
    { href: "/sessions", icon: ClipboardList, label: "Sessions Log" },
    { href: "/reports", icon: LayoutDashboard, label: "Reports" },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {open && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden" 
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed top-0 left-0 bottom-0 w-64 bg-card border-r z-50 transition-transform lg:translate-x-0 flex flex-col",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex items-center gap-3 border-b">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">P</div>
          <span className="text-xl font-bold tracking-tight text-primary">ProTracker</span>
        </div>

        <nav className="flex-1 p-4 mt-4 overflow-y-auto">
          {navItems.map((item) => (
            <SidebarItem
              key={item.href}
              {...item}
              active={location === item.href}
              onClick={() => setOpen(false)}
            />
          ))}
        </nav>

        <div className="p-4 border-t bg-secondary/50">
          <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-card border">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <User size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold">Trainer Dash</p>
              <p className="text-xs text-muted-foreground">Administrator</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
      
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Mobile Header */}
        <header className="lg:hidden h-16 border-b flex items-center px-6 bg-card sticky top-0 z-30">
          <button onClick={() => setSidebarOpen(true)} className="p-2 -ml-2 text-muted-foreground">
            <Menu size={24} />
          </button>
          <span className="ml-4 font-bold text-primary">ProTracker</span>
        </header>

        <main className="flex-1">
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/companies" component={Companies} />
            <Route path="/courses" component={Courses} />
            <Route path="/sessions" component={SessionsLog} />
            <Route path="/reports" component={Reports} />
            <Route>
              <div className="p-8 text-center">404 - Page Not Found</div>
            </Route>
          </Switch>
        </main>
      </div>
    </div>
  );
}

export default App;
