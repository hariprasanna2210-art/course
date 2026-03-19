import { useCompanies, useCourses, useSessions } from "@/hooks/use-api";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Users, GraduationCap, ClipboardList, Calendar } from "lucide-react";
import { format, startOfMonth, isAfter } from "date-fns";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { data: companies } = useCompanies();
  const { data: courses } = useCourses();
  const { data: sessions } = useSessions();

  const activeCourses = courses?.filter((c: any) => c.hoursUsed < c.totalHours) || [];
  const monthlySessions = sessions?.filter((s: any) => isAfter(new Date(s.date), startOfMonth(new Date()))) || [];
  const monthlyHours = monthlySessions.reduce((acc: number, s: any) => acc + parseFloat(s.hoursTeached), 0);

  const stats = [
    { label: "Total Companies", value: companies?.length || 0, icon: Users, color: "text-blue-600", bg: "bg-blue-100" },
    { label: "Active Courses", value: activeCourses.length, icon: GraduationCap, color: "text-indigo-600", bg: "bg-indigo-100" },
    { label: "Sessions This Month", value: monthlySessions.length, icon: ClipboardList, color: "text-emerald-600", bg: "bg-emerald-100" },
    { label: "Hours Taught (Month)", value: `${monthlyHours}h`, icon: Calendar, color: "text-amber-600", bg: "bg-amber-100" },
  ];

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back, Trainer! Here's what's happening this month.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
          <Card key={i} className="border-none shadow-sm bg-card hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between space-y-0 pb-2">
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                <div className={`${stat.bg} ${stat.color} p-2 rounded-lg`}>
                  <stat.icon size={20} />
                </div>
              </div>
              <div className="mt-4">
                <p className="text-3xl font-bold">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-xl font-bold">Recent Sessions</CardTitle>
              <CardDescription>Latest teaching activities across all courses.</CardDescription>
            </div>
            <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5">
              History
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {sessions?.slice(0, 5).map((session: any) => (
                <div key={session.id} className="flex items-center justify-between p-4 rounded-xl border bg-secondary/10 group hover:bg-secondary/20 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-background border flex items-center justify-center text-primary shrink-0">
                      <Calendar size={20} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm">{session.courseName}</h4>
                      <p className="text-xs text-muted-foreground">{format(new Date(session.date), "MMMM d, yyyy")}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-primary">{session.hoursTeached} hrs</div>
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground justify-end mt-1">
                      <span className="text-green-600 font-bold">{session.studentsCount - session.studentsAbsent}P</span>
                      <span>/</span>
                      <span className="text-red-600 font-bold">{session.studentsAbsent}A</span>
                    </div>
                  </div>
                </div>
              ))}
              {sessions?.length === 0 && (
                <p className="text-center py-8 text-muted-foreground text-sm">No recent sessions found.</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl font-bold">Active Courses</CardTitle>
            <CardDescription>Quick view of current course progress.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {activeCourses.slice(0, 4).map((course: any) => {
              const usagePercent = course.totalHours > 0 ? (course.hoursUsed / course.totalHours) * 100 : 0;
              return (
                <div key={course.id} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium truncate max-w-[150px]">{course.name}</span>
                    <span className="text-xs text-muted-foreground">{course.hoursUsed}/{course.totalHours}h</span>
                  </div>
                  <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-500" 
                      style={{ width: `${usagePercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {activeCourses.length === 0 && (
              <p className="text-center py-8 text-muted-foreground text-sm">No active courses.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
