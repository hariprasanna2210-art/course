import { useState } from "react";
import { useCourses, useStudents } from "@/hooks/use-api";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Eye, Layout, Loader2, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { cn } from "@/lib/utils";

type ReportType = "Full Course" | "Daily" | "Weekly" | "Custom" | "All Students" | "Single Student";

export default function Reports() {
  const { data: courses } = useCourses();
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [reportType, setReportType] = useState<ReportType>("Full Course");
  
  const [dateRange, setDateRange] = useState({
    start: format(new Date(), "yyyy-MM-dd"),
    end: format(new Date(), "yyyy-MM-dd"),
  });

  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const { data: students } = useStudents(selectedCourseId ? parseInt(selectedCourseId) : undefined);
  
  const [reportData, setReportData] = useState<any>(null);
  const [isFetching, setIsFetching] = useState(false);

  const selectedCourse = courses?.find((c: any) => c.id.toString() === selectedCourseId);

  const fetchReportData = async () => {
    if (!selectedCourseId) return;
    setIsFetching(true);
    try {
      let url = `/api/courses/${selectedCourseId}/report`;
      if (reportType === "Daily" || reportType === "Weekly" || reportType === "Custom") {
        url += `?startDate=${dateRange.start}&endDate=${dateRange.end}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      setReportData(data);
    } catch (error) {
      console.error("Failed to fetch report data", error);
    } finally {
      setIsFetching(false);
    }
  };

  const generatePDF = () => {
    if (!reportData || !selectedCourse) return;

    const doc = new jsPDF();
    const primaryBlue: [number, number, number] = [37, 99, 235]; // #2563eb

    // Brand Header
    doc.setFillColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.rect(0, 0, 210, 40, "F");
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text("ProTracker", 15, 20);
    doc.setFontSize(10);
    doc.text("Freelance IT Classes - Performance Report", 15, 28);
    
    doc.setFontSize(14);
    doc.text(selectedCourse.name, 200, 20, { align: "right" });
    doc.setFontSize(10);
    doc.text(`Batch: ${selectedCourse.batch || "N/A"}`, 200, 28, { align: "right" });

    // Summary Section
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(16);
    doc.text("Report Summary", 15, 55);
    
    const summaryY = 65;
    const stats = [
      ["Total Sessions", reportData.sessions.length.toString()],
      ["Hours Taught", reportData.sessions.reduce((acc: number, s: any) => acc + parseFloat(s.hoursTeached), 0).toString()],
      ["Students Enrolled", reportData.students.length.toString()],
      ["Avg Attendance", (reportData.sessions.length > 0 ? (reportData.sessions.reduce((acc: number, s: any) => acc + (s.studentsCount - s.studentsAbsent), 0) / (reportData.sessions.length * reportData.students.length) * 100).toFixed(1) : "0") + "%"]
    ];

    autoTable(doc, {
      startY: summaryY,
      head: [["Metric", "Value"]],
      body: stats,
      theme: "striped",
      headStyles: { fillColor: primaryBlue },
      margin: { left: 15, right: 15 }
    });

    // Session Log Table
    doc.setFontSize(16);
    doc.text("Session Log", 15, (doc as any).lastAutoTable.finalY + 15);

    const sessionRows = reportData.sessions.map((s: any) => [
      format(new Date(s.date), "MMM d, yyyy"),
      s.hoursTeached + "h",
      s.studentsCount - s.studentsAbsent,
      s.studentsAbsent,
      s.notes || "-"
    ]);

    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 20,
      head: [["Date", "Hours", "Present", "Absent", "Notes"]],
      body: sessionRows,
      headStyles: { fillColor: primaryBlue },
    });

    // Footer
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text(`Generated on ${format(new Date(), "PPpp")} | Page ${i} of ${pageCount}`, 105, 285, { align: "center" });
    }

    doc.save(`ProTracker_Report_${selectedCourse.name}_${format(new Date(), "yyyyMMdd")}.pdf`);
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
        <p className="text-muted-foreground mt-1">Generate and export class performance data.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Panel: Configuration */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Report Settings</CardTitle>
            <CardDescription>Select course and report parameters.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Course</label>
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
              >
                <option value="">Select Course...</option>
                {courses?.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Report Type</label>
              <div className="grid grid-cols-1 gap-2">
                {["Full Course", "Daily", "Weekly", "Custom", "All Students", "Single Student"].map((type) => (
                  <button
                    key={type}
                    onClick={() => setReportType(type as ReportType)}
                    className={cn(
                      "flex items-center justify-between px-3 py-2 text-sm rounded-lg border transition-all text-left",
                      reportType === type 
                        ? "bg-primary/10 border-primary text-primary font-medium" 
                        : "hover:bg-secondary/50 border-transparent text-muted-foreground"
                    )}
                  >
                    <span>{type}</span>
                    {reportType === type && <ChevronRight size={14} />}
                  </button>
                ))}
              </div>
            </div>

            {(reportType === "Daily" || reportType === "Weekly" || reportType === "Custom") && (
              <div className="space-y-4 pt-2 border-t">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Start Date</label>
                  <Input type="date" value={dateRange.start} onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })} />
                </div>
                {(reportType === "Weekly" || reportType === "Custom") && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">End Date</label>
                    <Input type="date" value={dateRange.end} onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })} />
                  </div>
                )}
              </div>
            )}

            {reportType === "Single Student" && (
              <div className="space-y-2 pt-2 border-t">
                <label className="text-sm font-medium">Select Student</label>
                <select 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                >
                  <option value="">Choose Student...</option>
                  {students?.map((s: any) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            )}

            <Button 
              className="w-full gap-2 mt-4" 
              onClick={fetchReportData}
              disabled={!selectedCourseId || isFetching}
            >
              {isFetching ? <Loader2 className="animate-spin" size={18} /> : <Eye size={18} />}
              Preview Report
            </Button>
          </CardContent>
        </Card>

        {/* Right Panel: Preview */}
        <div className="lg:col-span-3 space-y-6">
          {!reportData ? (
            <div className="h-full min-h-[400px] border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-12 text-center bg-card">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                <FileText className="text-muted-foreground" size={32} />
              </div>
              <h3 className="text-lg font-semibold">No Preview Available</h3>
              <p className="text-muted-foreground max-w-sm mt-2">
                Adjust the settings on the left and click "Preview Report" to see the data before downloading.
              </p>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Layout className="text-primary" size={20} />
                  Report Preview: {reportType}
                </h3>
                <Button variant="outline" className="gap-2 text-primary border-primary/20 hover:bg-primary/5" onClick={generatePDF}>
                  <Download size={18} />
                  Download PDF
                </Button>
              </div>

              {/* Preview Content */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card className="bg-primary/5 border-primary/10">
                  <CardContent className="p-6">
                    <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">Sessions</p>
                    <p className="text-3xl font-bold">{reportData.sessions.length}</p>
                  </CardContent>
                </Card>
                <Card className="bg-primary/5 border-primary/10">
                  <CardContent className="p-6">
                    <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">Total Hours</p>
                    <p className="text-3xl font-bold">
                      {reportData.sessions.reduce((acc: number, s: any) => acc + parseFloat(s.hoursTeached), 0).toFixed(1)}
                    </p>
                  </CardContent>
                </Card>
                <Card className="bg-primary/5 border-primary/10">
                  <CardContent className="p-6">
                    <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">Avg Attendance</p>
                    <p className="text-3xl font-bold">
                      {reportData.sessions.length > 0 ? (reportData.sessions.reduce((acc: number, s: any) => acc + (s.studentsCount - s.studentsAbsent), 0) / (reportData.sessions.length * reportData.students.length) * 100).toFixed(0) : 0}%
                    </p>
                  </CardContent>
                </Card>
              </div>

              <div className="border rounded-xl bg-card overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-secondary/30">
                    <tr className="text-sm font-medium border-b">
                      <th className="p-4">Date</th>
                      <th className="p-4">Hours</th>
                      <th className="p-4">Notes</th>
                      <th className="p-4">Attendance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {reportType === "Single Student" ? (
                      reportData.sessions.map((s: any) => {
                        const att = s.attendance.find((a: any) => a.studentId.toString() === selectedStudentId);
                        return (
                          <tr key={s.id}>
                            <td className="p-4 text-sm">{format(new Date(s.date), "PPP")}</td>
                            <td className="p-4 text-sm font-mono">{s.hoursTeached}h</td>
                            <td className="p-4 text-sm italic">{s.notes || "-"}</td>
                            <td className="p-4">
                              {att?.isPresent ? (
                                <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-none">Present</Badge>
                              ) : (
                                <Badge variant="destructive">Absent</Badge>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      reportData.sessions.map((s: any) => (
                        <tr key={s.id}>
                          <td className="p-4 text-sm">{format(new Date(s.date), "PPP")}</td>
                          <td className="p-4 text-sm font-mono">{s.hoursTeached}h</td>
                          <td className="p-4 text-sm italic">{s.notes || "-"}</td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              {s.attendance.slice(0, 5).map((a: any, i: number) => (
                                <div 
                                  key={i} 
                                  className={cn(
                                    "w-2 h-2 rounded-full",
                                    a.isPresent ? "bg-green-500" : "bg-red-500"
                                  )}
                                  title={`${a.studentName}: ${a.isPresent ? "Present" : "Absent"}`}
                                />
                              ))}
                              {s.attendance.length > 5 && <span className="text-[10px] text-muted-foreground">+{s.attendance.length - 5}</span>}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
