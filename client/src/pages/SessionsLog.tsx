import { useState, useEffect } from "react";
import { useSessions, useCourses, useStudents, useCreateSession, useDeleteSession } from "@/hooks/use-api";
import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Loader2, Calendar, User, UserMinus } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export default function SessionsLog() {
  const { data: sessions, isLoading: sessionsLoading } = useSessions();
  const { data: courses } = useCourses();
  const createSession = useCreateSession();
  const deleteSession = useDeleteSession();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const { data: courseStudents, isLoading: studentsLoading } = useStudents(selectedCourseId ? parseInt(selectedCourseId) : undefined);
  
  const [formData, setFormData] = useState({
    date: format(new Date(), "yyyy-MM-dd"),
    hoursTeached: 1,
    notes: "",
  });

  const [attendance, setAttendance] = useState<any[]>([]);

  // Sync attendance list when students are loaded for a selected course
  useEffect(() => {
    if (courseStudents) {
      setAttendance(courseStudents.map((s: any) => ({
        studentId: s.id,
        name: s.name,
        isPresent: true,
        remark: "",
      })));
    }
  }, [courseStudents]);

  const handleToggleAttendance = (studentId: number) => {
    setAttendance(prev => prev.map(a => 
      a.studentId === studentId ? { ...a, isPresent: !a.isPresent } : a
    ));
  };

  const handleRemarkChange = (studentId: number, remark: string) => {
    setAttendance(prev => prev.map(a => 
      a.studentId === studentId ? { ...a, remark } : a
    ));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId) return;

    await createSession.mutateAsync({
      courseId: parseInt(selectedCourseId),
      date: formData.date,
      hoursTeached: parseFloat(formData.hoursTeached as any),
      notes: formData.notes,
      attendance: attendance.map(a => ({
        studentId: a.studentId,
        isPresent: a.isPresent,
        remark: a.remark,
      })),
    });

    setIsModalOpen(false);
    setSelectedCourseId("");
    setAttendance([]);
    setFormData({ date: format(new Date(), "yyyy-MM-dd"), hoursTeached: 1, notes: "" });
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sessions Log</h1>
          <p className="text-muted-foreground mt-1">Track daily classes and student attendance.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="flex gap-2">
          <Plus size={18} />
          Log Session
        </Button>
      </div>

      <div className="space-y-4">
        {sessionsLoading ? (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="animate-spin text-primary" size={32} />
          </div>
        ) : (
          <div className="border rounded-xl overflow-hidden bg-card">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-secondary/50 text-sm font-medium border-b">
                  <th className="p-4">Date</th>
                  <th className="p-4">Course</th>
                  <th className="p-4">Hours</th>
                  <th className="p-4">Attendance</th>
                  <th className="p-4">Notes</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {sessions?.map((session: any) => (
                  <tr key={session.id} className="hover:bg-muted/30 transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-primary" />
                        <span className="font-medium text-sm">
                          {format(new Date(session.date), "MMM d, yyyy")}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-sm font-medium">{session.courseName}</span>
                    </td>
                    <td className="p-4">
                      <Badge variant="outline" className="font-mono">
                        {session.hoursTeached} hrs
                      </Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 text-green-600 text-xs font-semibold">
                          <User size={12} />
                          {session.studentsCount - session.studentsAbsent}
                        </div>
                        <div className="flex items-center gap-1 text-destructive text-xs font-semibold">
                          <UserMinus size={12} />
                          {session.studentsAbsent}
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="text-sm text-muted-foreground truncate max-w-[200px]" title={session.notes}>
                        {session.notes || "-"}
                      </p>
                    </td>
                    <td className="p-4 text-right">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => deleteSession.mutate(session.id)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </td>
                  </tr>
                ))}
                {sessions?.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-12 text-center text-muted-foreground">
                      No sessions logged yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogClose onClick={() => setIsModalOpen(false)} />
          <DialogHeader>
            <DialogTitle>Log Training Session</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Select Course</label>
                <select 
                  required
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                >
                  <option value="">Choose a course...</option>
                  {courses?.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Session Date</label>
                <Input 
                  type="date" 
                  required 
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Hours Taught</label>
                <Input 
                  type="number" 
                  step="0.5" 
                  required 
                  value={formData.hoursTeached}
                  onChange={(e) => setFormData({ ...formData, hoursTeached: e.target.value as any })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Quick Notes</label>
                <Input 
                  placeholder="Topic covered..." 
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <User size={16} className="text-primary" />
                Attendance ({attendance.length} Students)
              </h3>
              
              <div className="border rounded-lg divide-y bg-secondary/10">
                {selectedCourseId ? (
                  studentsLoading ? (
                    <div className="p-8 text-center"><Loader2 className="animate-spin inline mr-2" /> Loading Students...</div>
                  ) : attendance.length > 0 ? (
                    attendance.map((a) => (
                      <div key={a.studentId} className="p-3 flex items-center justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{a.name}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Input 
                            placeholder="Remark" 
                            className="h-8 text-xs w-32" 
                            value={a.remark}
                            onChange={(e) => handleRemarkChange(a.studentId, e.target.value)}
                          />
                          <button
                            type="button"
                            onClick={() => handleToggleAttendance(a.studentId)}
                            className={cn(
                              "px-3 py-1 rounded-full text-xs font-bold transition-all",
                              a.isPresent 
                                ? "bg-green-100 text-green-700 hover:bg-green-200" 
                                : "bg-red-100 text-red-700 hover:bg-red-200"
                            )}
                          >
                            {a.isPresent ? "Present" : "Absent"}
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-sm text-muted-foreground">No students enrolled in this course.</div>
                  )
                ) : (
                  <div className="p-8 text-center text-sm text-muted-foreground italic">Select a course to load students.</div>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={createSession.isPending || !selectedCourseId}>
                {createSession.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Log Session
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
