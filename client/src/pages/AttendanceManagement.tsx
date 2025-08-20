import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { AttendanceRecord } from "@shared/schema";

export default function AttendanceManagement() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isAddingRecord, setIsAddingRecord] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: todayAttendance, isLoading } = useQuery({
    queryKey: ["/api/attendance/today"],
  });

  const { data: attendanceByDate } = useQuery({
    queryKey: ["/api/attendance", { date: selectedDate }],
    enabled: !!selectedDate,
  });

  const createAttendanceMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/attendance", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Attendance record created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/attendance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setIsAddingRecord(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create attendance record",
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'present':
        return <Badge className="bg-success/10 text-success border-success/20" data-testid={`badge-status-present`}>Present</Badge>;
      case 'absent':
        return <Badge variant="outline" className="bg-error/10 text-error border-error/20" data-testid={`badge-status-absent`}>Absent</Badge>;
      case 'leave':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200" data-testid={`badge-status-leave`}>Leave</Badge>;
      case 'sick_leave':
        return <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200" data-testid={`badge-status-sick-leave`}>Sick Leave</Badge>;
      case 'vacation':
        return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200" data-testid={`badge-status-vacation`}>Vacation</Badge>;
      case 'moved_temp':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200" data-testid={`badge-status-moved-temp`}>Moved (Temp)</Badge>;
      case 'moved_perm':
        return <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200" data-testid={`badge-status-moved-perm`}>Moved (Perm)</Badge>;
      default:
        return <Badge variant="outline" data-testid={`badge-status-unknown`}>{status}</Badge>;
    }
  };

  const attendanceToDisplay = selectedDate === new Date().toISOString().split('T')[0] 
    ? todayAttendance 
    : attendanceByDate;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Attendance Management</h1>
        </div>
        <Card className="animate-pulse">
          <CardContent className="p-6">
            <div className="h-64 bg-gray-200 rounded"></div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold" data-testid="text-page-title">Attendance Management</h1>
        <Button onClick={() => setIsAddingRecord(true)} data-testid="button-add-record">
          <i className="fas fa-plus mr-2"></i>
          Add Record
        </Button>
      </div>

      {/* Date Filter */}
      <Card>
        <CardHeader>
          <CardTitle>View Attendance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <div>
              <Label htmlFor="date-filter">Select Date</Label>
              <Input
                id="date-filter"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-auto"
                data-testid="input-date-filter"
              />
            </div>
            <div className="text-sm text-gray-600">
              <i className="fas fa-info-circle mr-1"></i>
              Showing {Array.isArray(attendanceToDisplay) ? attendanceToDisplay.length : 0} records
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Attendance Records */}
      <Card>
        <CardHeader>
          <CardTitle data-testid="text-attendance-records-title">
            Attendance Records - {new Date(selectedDate).toLocaleDateString()}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {Array.isArray(attendanceToDisplay) && attendanceToDisplay.length > 0 ? (
            <div className="space-y-4">
              {attendanceToDisplay.map((record: any) => (
                <div 
                  key={record.id} 
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                  data-testid={`card-attendance-${record.id}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-4">
                      <div>
                        <p className="font-medium text-gray-900" data-testid={`text-user-id-${record.id}`}>
                          User ID: {record.userId}
                        </p>
                        <p className="text-sm text-gray-600" data-testid={`text-record-date-${record.id}`}>
                          {new Date(record.date).toLocaleDateString()} at {new Date(record.date).toLocaleTimeString()}
                        </p>
                      </div>
                      <div>
                        {getStatusBadge(record.status)}
                      </div>
                    </div>
                    {record.comment && (
                      <p className="text-sm text-gray-700 mt-2" data-testid={`text-comment-${record.id}`}>
                        <i className="fas fa-comment text-xs mr-1"></i>
                        {record.comment}
                      </p>
                    )}
                    {record.newTeam && (
                      <p className="text-sm text-blue-600 mt-1" data-testid={`text-new-team-${record.id}`}>
                        <i className="fas fa-users text-xs mr-1"></i>
                        New Team: {record.newTeam}
                      </p>
                    )}
                  </div>
                  <div className="text-xs text-gray-500" data-testid={`text-recorded-by-${record.id}`}>
                    Recorded by: {record.recordedBy}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <i className="fas fa-calendar-alt text-4xl text-gray-400 mb-4"></i>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Attendance Records</h3>
              <p className="text-gray-500 mb-4">No attendance records found for the selected date.</p>
              <Button onClick={() => setIsAddingRecord(true)} data-testid="button-add-first-record">
                <i className="fas fa-plus mr-2"></i>
                Add First Record
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Record Modal */}
      {isAddingRecord && (
        <AddAttendanceModal
          onSave={(data) => createAttendanceMutation.mutate(data)}
          onClose={() => setIsAddingRecord(false)}
          isLoading={createAttendanceMutation.isPending}
        />
      )}
    </div>
  );
}

// Add Attendance Modal Component
function AddAttendanceModal({
  onSave,
  onClose,
  isLoading,
}: {
  onSave: (data: any) => void;
  onClose: () => void;
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    userId: '',
    date: new Date().toISOString(),
    status: '',
    comment: '',
    newTeam: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.userId && formData.status) {
      onSave({
        ...formData,
        date: new Date(formData.date),
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full" data-testid="modal-add-attendance">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold" data-testid="text-add-modal-title">Add Attendance Record</h3>
          <p className="text-sm text-gray-600">Create a new attendance record</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <Label htmlFor="userId">User ID *</Label>
            <Input
              id="userId"
              value={formData.userId}
              onChange={(e) => setFormData(prev => ({ ...prev, userId: e.target.value }))}
              placeholder="Enter user ID"
              required
              data-testid="input-user-id"
            />
          </div>

          <div>
            <Label htmlFor="date">Date & Time *</Label>
            <Input
              id="date"
              type="datetime-local"
              value={formData.date.slice(0, 16)}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              required
              data-testid="input-attendance-date"
            />
          </div>

          <div>
            <Label htmlFor="status">Status *</Label>
            <Select value={formData.status} onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}>
              <SelectTrigger data-testid="select-attendance-status">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="present">Present</SelectItem>
                <SelectItem value="absent">Absent</SelectItem>
                <SelectItem value="leave">Leave</SelectItem>
                <SelectItem value="sick_leave">Sick Leave</SelectItem>
                <SelectItem value="vacation">Vacation</SelectItem>
                <SelectItem value="moved_temp">Moved (Temporary)</SelectItem>
                <SelectItem value="moved_perm">Moved (Permanent)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="comment">Comment</Label>
            <Textarea
              id="comment"
              value={formData.comment}
              onChange={(e) => setFormData(prev => ({ ...prev, comment: e.target.value }))}
              placeholder="Additional comments..."
              data-testid="textarea-attendance-comment"
            />
          </div>

          {(formData.status === 'moved_temp' || formData.status === 'moved_perm') && (
            <div>
              <Label htmlFor="newTeam">New Team</Label>
              <Input
                id="newTeam"
                value={formData.newTeam}
                onChange={(e) => setFormData(prev => ({ ...prev, newTeam: e.target.value }))}
                placeholder="Enter new team name"
                data-testid="input-new-team"
              />
            </div>
          )}

          <div className="flex space-x-3 pt-4">
            <Button 
              type="submit" 
              disabled={isLoading || !formData.userId || !formData.status}
              data-testid="button-save-attendance"
            >
              {isLoading ? "Saving..." : "Save Record"}
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              data-testid="button-cancel-attendance"
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
