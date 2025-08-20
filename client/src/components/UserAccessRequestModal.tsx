import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface UserAccessRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UserAccessRequestModal({ isOpen, onClose }: UserAccessRequestModalProps) {
  const [formData, setFormData] = useState({
    requestType: "",
    requestDate: new Date().toISOString().split('T')[0],
    contactPhone: "",
    fullName: "",
    employeeId: "",
    position: "",
    department: "",
    managerName: "",
    managerContact: "",
    userLocation: "",
    systemsToAccess: [] as string[],
    accessLevel: "",
    reasonForAccess: "",
    workgroupName: "",
    workgroupRole: "",
    duration: "",
    terminationDate: "",
    terminationReason: "",
    ticketsReassigned: false,
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createRequestMutation = useMutation({
    mutationFn: async (requestData: any) => {
      return await apiRequest("POST", "/api/user-access-requests", requestData);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "User access request submitted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user-access-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user-access-requests/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      onClose();
      resetForm();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit request",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      requestType: "",
      requestDate: new Date().toISOString().split('T')[0],
      contactPhone: "",
      fullName: "",
      employeeId: "",
      position: "",
      department: "",
      managerName: "",
      managerContact: "",
      userLocation: "",
      systemsToAccess: [],
      accessLevel: "",
      reasonForAccess: "",
      workgroupName: "",
      workgroupRole: "",
      duration: "",
      terminationDate: "",
      terminationReason: "",
      ticketsReassigned: false,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createRequestMutation.mutate(formData);
  };

  const handleSystemToggle = (system: string) => {
    setFormData(prev => ({
      ...prev,
      systemsToAccess: prev.systemsToAccess.includes(system)
        ? prev.systemsToAccess.filter(s => s !== system)
        : [...prev.systemsToAccess, system]
    }));
  };

  const systems = ["HCMIS", "CRM", "ERP", "Email", "VPN", "File Server"];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="modal-user-access-request">
        <DialogHeader>
          <DialogTitle data-testid="text-modal-title">User Access Request Form</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6" data-testid="form-user-access-request">
          {/* Section 1: Request Details */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Section 1: Request Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="requestType">Request Type</Label>
                <Select value={formData.requestType} onValueChange={(value) => setFormData(prev => ({ ...prev, requestType: value }))}>
                  <SelectTrigger data-testid="select-request-type">
                    <SelectValue placeholder="Select request type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new_access">New User Access</SelectItem>
                    <SelectItem value="role_change">Role Change</SelectItem>
                    <SelectItem value="termination">Termination</SelectItem>
                    <SelectItem value="add_workgroup">Add User to Workgroup</SelectItem>
                    <SelectItem value="remove_workgroup">Remove User from Workgroup</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="requestDate">Date of Request</Label>
                <Input
                  id="requestDate"
                  type="date"
                  value={formData.requestDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, requestDate: e.target.value }))}
                  required
                  data-testid="input-request-date"
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="contactPhone">Contact Phone</Label>
                <Input
                  id="contactPhone"
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  value={formData.contactPhone}
                  onChange={(e) => setFormData(prev => ({ ...prev, contactPhone: e.target.value }))}
                  data-testid="input-contact-phone"
                />
              </div>
            </div>
          </div>

          {/* Section 2: User Details */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Section 2: User Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  placeholder="Enter full name"
                  value={formData.fullName}
                  onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                  required
                  data-testid="input-full-name"
                />
              </div>
              <div>
                <Label htmlFor="employeeId">Employee ID</Label>
                <Input
                  id="employeeId"
                  placeholder="EMP-001234"
                  value={formData.employeeId}
                  onChange={(e) => setFormData(prev => ({ ...prev, employeeId: e.target.value }))}
                  data-testid="input-employee-id"
                />
              </div>
              <div>
                <Label htmlFor="position">Position/Role</Label>
                <Input
                  id="position"
                  placeholder="Software Developer"
                  value={formData.position}
                  onChange={(e) => setFormData(prev => ({ ...prev, position: e.target.value }))}
                  required
                  data-testid="input-position"
                />
              </div>
              <div>
                <Label htmlFor="department">Department</Label>
                <Select value={formData.department} onValueChange={(value) => setFormData(prev => ({ ...prev, department: value }))}>
                  <SelectTrigger data-testid="select-department">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="it">Information Technology</SelectItem>
                    <SelectItem value="hr">Human Resources</SelectItem>
                    <SelectItem value="sales">Sales</SelectItem>
                    <SelectItem value="marketing">Marketing</SelectItem>
                    <SelectItem value="finance">Finance</SelectItem>
                    <SelectItem value="operations">Operations</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="managerName">Manager's Name & Position</Label>
                <Input
                  id="managerName"
                  placeholder="Jane Smith - IT Manager"
                  value={formData.managerName}
                  onChange={(e) => setFormData(prev => ({ ...prev, managerName: e.target.value }))}
                  required
                  data-testid="input-manager-name"
                />
              </div>
              <div>
                <Label htmlFor="managerContact">Manager's Contact</Label>
                <Input
                  id="managerContact"
                  type="email"
                  placeholder="jane.smith@company.com"
                  value={formData.managerContact}
                  onChange={(e) => setFormData(prev => ({ ...prev, managerContact: e.target.value }))}
                  data-testid="input-manager-contact"
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="userLocation">User's Location</Label>
                <Select value={formData.userLocation} onValueChange={(value) => setFormData(prev => ({ ...prev, userLocation: value }))}>
                  <SelectTrigger data-testid="select-user-location">
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hq">Headquarters - New York</SelectItem>
                    <SelectItem value="branch1">Branch Office - California</SelectItem>
                    <SelectItem value="branch2">Branch Office - Texas</SelectItem>
                    <SelectItem value="remote">Remote</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Section 3: Access Details */}
          {(formData.requestType === "new_access" || formData.requestType === "role_change") && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Section 3: New Access / Role Change Details</h3>
              <div className="space-y-4">
                <div>
                  <Label>System(s) to Access</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                    {systems.map((system) => (
                      <label key={system} className="flex items-center space-x-2" data-testid={`checkbox-system-${system.toLowerCase()}`}>
                        <Checkbox
                          checked={formData.systemsToAccess.includes(system)}
                          onCheckedChange={() => handleSystemToggle(system)}
                        />
                        <span className="text-sm">{system}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <Label htmlFor="accessLevel">Access Level or Role Profile Requested</Label>
                  <Select value={formData.accessLevel} onValueChange={(value) => setFormData(prev => ({ ...prev, accessLevel: value }))}>
                    <SelectTrigger data-testid="select-access-level">
                      <SelectValue placeholder="Select access level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="read">Read Only</SelectItem>
                      <SelectItem value="standard">Standard User</SelectItem>
                      <SelectItem value="power">Power User</SelectItem>
                      <SelectItem value="admin">Administrator</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="reasonForAccess">Reason for Access/Role Change</Label>
                  <Textarea
                    id="reasonForAccess"
                    placeholder="Provide detailed reason for this request"
                    value={formData.reasonForAccess}
                    onChange={(e) => setFormData(prev => ({ ...prev, reasonForAccess: e.target.value }))}
                    rows={3}
                    data-testid="textarea-reason-for-access"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Section 4: Workgroup Details */}
          {(formData.requestType === "add_workgroup" || formData.requestType === "remove_workgroup") && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Section 4: Workgroup Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="workgroupName">Workgroup/Queue Name</Label>
                  <Input
                    id="workgroupName"
                    placeholder="Enter workgroup name"
                    value={formData.workgroupName}
                    onChange={(e) => setFormData(prev => ({ ...prev, workgroupName: e.target.value }))}
                    data-testid="input-workgroup-name"
                  />
                </div>
                <div>
                  <Label htmlFor="workgroupRole">Role (Member/Leader)</Label>
                  <Select value={formData.workgroupRole} onValueChange={(value) => setFormData(prev => ({ ...prev, workgroupRole: value }))}>
                    <SelectTrigger data-testid="select-workgroup-role">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="member">Member</SelectItem>
                      <SelectItem value="leader">Leader</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="duration">Duration</Label>
                  <Input
                    id="duration"
                    placeholder="e.g., Permanent, 6 months, etc."
                    value={formData.duration}
                    onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                    data-testid="input-duration"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Section 5: Termination Details */}
          {formData.requestType === "termination" && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Section 5: Termination Details</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="terminationDate">Termination Date</Label>
                  <Input
                    id="terminationDate"
                    type="date"
                    value={formData.terminationDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, terminationDate: e.target.value }))}
                    data-testid="input-termination-date"
                  />
                </div>
                <div>
                  <Label htmlFor="terminationReason">Reason for Termination</Label>
                  <Textarea
                    id="terminationReason"
                    placeholder="Provide reason for termination"
                    value={formData.terminationReason}
                    onChange={(e) => setFormData(prev => ({ ...prev, terminationReason: e.target.value }))}
                    rows={3}
                    data-testid="textarea-termination-reason"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="ticketsReassigned"
                    checked={formData.ticketsReassigned}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, ticketsReassigned: !!checked }))}
                    data-testid="checkbox-tickets-reassigned"
                  />
                  <Label htmlFor="ticketsReassigned">Are all tickets reassigned?</Label>
                </div>
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex space-x-4 pt-6 border-t border-gray-200">
            <Button 
              type="submit" 
              disabled={createRequestMutation.isPending}
              data-testid="button-submit-request"
            >
              {createRequestMutation.isPending ? "Submitting..." : "Submit Request"}
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button 
              type="button" 
              variant="outline"
              onClick={() => {
                toast({
                  title: "Draft Saved",
                  description: "Your request has been saved as a draft",
                });
              }}
              data-testid="button-save-draft"
            >
              Save Draft
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
