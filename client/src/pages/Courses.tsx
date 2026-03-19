import { useState } from "react";
import { useCourses, useCompanies, useCreateCourse, useUpdateCourse, useDeleteCourse, useStudents, useCreateStudent, useDeleteStudent } from "@/hooks/use-api";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Plus, Edit2, Trash2, Loader2, Calendar, Users } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export default function Courses() {
  const { data: courses, isLoading: coursesLoading } = useCourses();
  const { data: companies } = useCompanies();
  
  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourse();
  const deleteCourse = useDeleteCourse();

  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    companyId: "",
    batch: "",
    totalHours: 0,
    startDate: "",
    endDate: "",
  });

  const handleOpenCourseModal = (course?: any) => {
    if (course) {
      setSelectedCourse(course);
      setFormData({
        name: course.name,
        companyId: course.companyId.toString(),
        batch: course.batch || "",
        totalHours: course.totalHours || 0,
        startDate: course.startDate ? format(new Date(course.startDate), "yyyy-MM-dd") : "",
        endDate: course.endDate ? format(new Date(course.endDate), "yyyy-MM-dd") : "",
      });
    } else {
      setSelectedCourse(null);
      setFormData({ name: "", companyId: "", batch: "", totalHours: 0, startDate: "", endDate: "" });
    }
    setIsCourseModalOpen(true);
  };

  const handleCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = { ...formData, companyId: parseInt(formData.companyId), totalHours: parseInt(formData.totalHours as any) };
    if (selectedCourse) {
      await updateCourse.mutateAsync({ id: selectedCourse.id, data });
    } else {
      await createCourse.mutateAsync(data);
    }
    setIsCourseModalOpen(false);
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Courses</h1>
          <p className="text-muted-foreground mt-1">Manage batches, schedules, and student enrollments.</p>
        </div>
        <Button onClick={() => handleOpenCourseModal()} className="flex gap-2">
          <Plus size={18} />
          Create Course
        </Button>
      </div>

      {coursesLoading ? (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {courses?.map((course: any) => {
            const usagePercent = course.totalHours > 0 ? (course.hoursUsed / course.totalHours) * 100 : 0;
            const remaining = Math.max(0, course.totalHours - course.hoursUsed);
            
            return (
              <Card key={course.id} className="overflow-hidden hover:shadow-md transition-shadow">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="secondary" className="px-2 py-0.5">
                      {course.companyName}
                    </Badge>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenCourseModal(course)}>
                        <Edit2 size={14} />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => deleteCourse.mutate(course.id)}>
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                  <CardTitle className="text-xl">{course.name}</CardTitle>
                  <CardDescription>Batch: {course.batch || "N/A"}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar size={14} className="text-primary" />
                      <span>{course.startDate ? format(new Date(course.startDate), "MMM d, yyyy") : "No start date"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar size={14} className="text-primary" />
                      <span>{course.totalHours} Total Hours</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm font-medium">
                      <span>Progress</span>
                      <span className={cn(
                        usagePercent >= 75 ? "text-destructive" : usagePercent >= 50 ? "text-amber-500" : "text-green-600"
                      )}>
                        {course.hoursUsed} / {course.totalHours} hrs ({usagePercent.toFixed(1)}%)
                      </span>
                    </div>
                    <Progress value={usagePercent} className={cn(
                      usagePercent >= 75 ? "[&>div]:bg-destructive" : usagePercent >= 50 ? "[&>div]:bg-amber-500" : "[&>div]:bg-green-600"
                    )} />
                    <p className="text-xs text-muted-foreground text-right">{remaining} hours remaining</p>
                  </div>
                </CardContent>
                <CardFooter className="bg-secondary/20 p-4">
                  <Button 
                    variant="outline" 
                    className="w-full flex gap-2"
                    onClick={() => {
                      setSelectedCourse(course);
                      setIsStudentModalOpen(true);
                    }}
                  >
                    <Users size={16} />
                    Manage Students
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* Course Modal */}
      <Dialog open={isCourseModalOpen} onOpenChange={setIsCourseModalOpen}>
        <DialogContent>
          <DialogClose onClick={() => setIsCourseModalOpen(false)} />
          <DialogHeader>
            <DialogTitle>{selectedCourse ? "Edit Course" : "Create New Course"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCourseSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Company</label>
              <select 
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={formData.companyId}
                onChange={(e) => setFormData({ ...formData, companyId: e.target.value })}
              >
                <option value="">Select Company</option>
                {companies?.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Course Name</label>
                <Input required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Batch</label>
                <Input value={formData.batch} onChange={(e) => setFormData({ ...formData, batch: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Total Hours</label>
              <Input type="number" required value={formData.totalHours} onChange={(e) => setFormData({ ...formData, totalHours: e.target.value as any })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Start Date</label>
                <Input type="date" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">End Date</label>
                <Input type="date" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCourseModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={createCourse.isPending || updateCourse.isPending}>
                {selectedCourse ? "Save Changes" : "Create Course"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Student Management Modal */}
      {selectedCourse && (
        <StudentModal 
          isOpen={isStudentModalOpen} 
          onClose={() => setIsStudentModalOpen(false)} 
          courseId={selectedCourse.id}
          courseName={selectedCourse.name}
        />
      )}
    </div>
  );
}

function StudentModal({ isOpen, onClose, courseId, courseName }: any) {
  const { data: students, isLoading } = useStudents(courseId);
  const addStudent = useCreateStudent();
  const deleteStudent = useDeleteStudent();
  const [newStudentName, setNewStudentName] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;
    await addStudent.mutateAsync({ courseId, name: newStudentName });
    setNewStudentName("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogClose onClick={onClose} />
        <DialogHeader>
          <DialogTitle>Enroll Students</DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">Course: {courseName}</p>
        </DialogHeader>
        
        <form onSubmit={handleAdd} className="flex gap-2 mb-6">
          <Input 
            placeholder="Student Name..." 
            value={newStudentName}
            onChange={(e) => setNewStudentName(e.target.value)}
          />
          <Button type="submit" disabled={addStudent.isPending}>
            <Plus size={18} />
          </Button>
        </form>

        <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
          {isLoading ? (
            <div className="flex justify-center py-4"><Loader2 className="animate-spin" size={24} /></div>
          ) : students?.length === 0 ? (
            <p className="text-center py-4 text-sm text-muted-foreground">No students enrolled yet.</p>
          ) : (
            students?.map((s: any) => (
              <div key={s.id} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg group">
                <span className="font-medium">{s.name}</span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => deleteStudent.mutate({ id: s.id, courseId })}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
