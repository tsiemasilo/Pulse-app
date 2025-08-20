import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import UserAccessRequestModal from "@/components/UserAccessRequestModal";
import type { UserAccessRequest } from "@shared/schema";

export default function UserAccessManagement() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<UserAccessRequest | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: requests, isLoading } = useQuery({
    queryKey: ["/api/user-access-requests"],
  });

  const updateRequestMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return await apiRequest("PATCH", `/api/user-access-requests/${id}`, data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Request updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user-access-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user-access-requests/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setSelectedRequest(null);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update request",
        variant: "destructive",
      });
    },
  });

  const handleApprove = (request: UserAccessRequest) => {
    updateRequestMutation.mutate({
      id: request.id,
      data: {
        status: 'approved',
        actionTaken: 'Request approved and access granted',
      },
    });
  };

  const handleReject = (request: UserAccessRequest) => {
    updateRequestMutation.mutate({
      id: request.id,
      data: {
        status: 'rejected',
        actionTaken: 'Request rejected',
      },
    });
  };

  const handleComplete = (request: UserAccessRequest, actionTaken: string, notes?: string) => {
    updateRequestMutation.mutate({
      id: request.id,
      data: {
        status: 'completed',
        actionTaken,
        notes,
      },
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20" data-testid={`badge-status-pending`}>Pending</Badge>;
      case 'approved':
        return <Badge variant="outline" className="bg-success/10 text-success border-success/20" data-testid={`badge-status-approved`}>Approved</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="bg-error/10 text-error border-error/20" data-testid={`badge-status-rejected`}>Rejected</Badge>;
      case 'completed':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200" data-testid={`badge-status-completed`}>Completed</Badge>;
      default:
        return <Badge variant="outline" data-testid={`badge-status-unknown`}>{status}</Badge>;
    }
  };

  const getRequestTypeLabel = (type: string) => {
    switch (type) {
      case 'new_access':
        return 'New User Access';
      case 'role_change':
        return 'Role Change';
      case 'termination':
        return 'Termination';
      case 'add_workgroup':
        return 'Add to Workgroup';
      case 'remove_workgroup':
        return 'Remove from Workgroup';
      default:
        return type;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">User Access Management</h1>
        </div>
        <div className="grid gap-6">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-32 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold" data-testid="text-page-title">User Access Management</h1>
        <Button onClick={() => setIsModalOpen(true)} data-testid="button-new-request">
          <i className="fas fa-plus mr-2"></i>
          New Request
        </Button>
      </div>

      {/* Requests List */}
      <div className="grid gap-6">
        {Array.isArray(requests) ? requests.map((request: any) => (
          <Card key={request.id} className="bg-surface" data-testid={`card-request-${request.id}`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg" data-testid={`text-request-title-${request.id}`}>
                    {getRequestTypeLabel(request.requestType)}
                  </CardTitle>
                  <p className="text-sm text-secondary mt-1" data-testid={`text-request-user-${request.id}`}>
                    {request.fullName} - {request.department}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  {getStatusBadge(request.status)}
                  <span className="text-xs text-gray-500" data-testid={`text-request-date-${request.id}`}>
                    {request.createdAt ? new Date(request.createdAt).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-sm text-gray-900 mb-2">Request Details</h4>
                  <div className="space-y-1 text-sm">
                    <p><span className="font-medium">Employee ID:</span> {request.employeeId || 'N/A'}</p>
                    <p><span className="font-medium">Position:</span> {request.position}</p>
                    <p><span className="font-medium">Manager:</span> {request.managerName}</p>
                    <p><span className="font-medium">Location:</span> {request.userLocation}</p>
                  </div>
                </div>
                
                {request.requestType === 'new_access' || request.requestType === 'role_change' ? (
                  <div>
                    <h4 className="font-medium text-sm text-gray-900 mb-2">Access Details</h4>
                    <div className="space-y-1 text-sm">
                      <p><span className="font-medium">Systems:</span> {request.systemsToAccess?.join(', ') || 'N/A'}</p>
                      <p><span className="font-medium">Access Level:</span> {request.accessLevel || 'N/A'}</p>
                      {request.reasonForAccess && (
                        <p><span className="font-medium">Reason:</span> {request.reasonForAccess}</p>
                      )}
                    </div>
                  </div>
                ) : request.requestType === 'termination' ? (
                  <div>
                    <h4 className="font-medium text-sm text-gray-900 mb-2">Termination Details</h4>
                    <div className="space-y-1 text-sm">
                      <p><span className="font-medium">Termination Date:</span> {request.terminationDate ? new Date(request.terminationDate).toLocaleDateString() : 'N/A'}</p>
                      <p><span className="font-medium">Reason:</span> {request.terminationReason || 'N/A'}</p>
                      <p><span className="font-medium">Tickets Reassigned:</span> {request.ticketsReassigned ? 'Yes' : 'No'}</p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h4 className="font-medium text-sm text-gray-900 mb-2">Workgroup Details</h4>
                    <div className="space-y-1 text-sm">
                      <p><span className="font-medium">Workgroup:</span> {request.workgroupName || 'N/A'}</p>
                      <p><span className="font-medium">Role:</span> {request.workgroupRole || 'N/A'}</p>
                      <p><span className="font-medium">Duration:</span> {request.duration || 'N/A'}</p>
                    </div>
                  </div>
                )}
              </div>

              {request.actionTaken && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-sm text-gray-900 mb-1">Action Taken</h4>
                  <p className="text-sm text-gray-700">{request.actionTaken}</p>
                  {request.notes && (
                    <p className="text-sm text-gray-600 mt-1">Notes: {request.notes}</p>
                  )}
                  {request.administratorName && (
                    <p className="text-xs text-gray-500 mt-2">
                      By: {request.administratorName} on {request.actionCompletedDate ? new Date(request.actionCompletedDate).toLocaleDateString() : 'N/A'}
                    </p>
                  )}
                </div>
              )}

              {request.status === 'pending' && (
                <div className="flex space-x-2 mt-4">
                  <Button 
                    onClick={() => handleApprove(request)}
                    disabled={updateRequestMutation.isPending}
                    className="bg-success text-white hover:bg-green-600"
                    data-testid={`button-approve-${request.id}`}
                  >
                    <i className="fas fa-check mr-2"></i>
                    Approve
                  </Button>
                  <Button 
                    onClick={() => handleReject(request)}
                    disabled={updateRequestMutation.isPending}
                    variant="outline"
                    className="border-error text-error hover:bg-error hover:text-white"
                    data-testid={`button-reject-${request.id}`}
                  >
                    <i className="fas fa-times mr-2"></i>
                    Reject
                  </Button>
                  <Button 
                    onClick={() => setSelectedRequest(request)}
                    disabled={updateRequestMutation.isPending}
                    variant="outline"
                    data-testid={`button-review-${request.id}`}
                  >
                    <i className="fas fa-eye mr-2"></i>
                    Review
                  </Button>
                </div>
              )}

              {request.status === 'approved' && (
                <div className="mt-4">
                  <Button 
                    onClick={() => setSelectedRequest(request)}
                    disabled={updateRequestMutation.isPending}
                    className="bg-blue-600 text-white hover:bg-blue-700"
                    data-testid={`button-complete-${request.id}`}
                  >
                    <i className="fas fa-check-circle mr-2"></i>
                    Mark as Completed
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )) : []}

        {(!Array.isArray(requests) || requests.length === 0) && (
          <Card>
            <CardContent className="text-center py-12">
              <i className="fas fa-users-cog text-4xl text-gray-400 mb-4"></i>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No User Access Requests</h3>
              <p className="text-gray-500 mb-4">Get started by creating a new user access request.</p>
              <Button onClick={() => setIsModalOpen(true)} data-testid="button-create-first-request">
                <i className="fas fa-plus mr-2"></i>
                Create First Request
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Complete Request Modal */}
      {selectedRequest && selectedRequest.status === 'approved' && (
        <CompleteRequestModal
          request={selectedRequest}
          onComplete={handleComplete}
          onClose={() => setSelectedRequest(null)}
          isLoading={updateRequestMutation.isPending}
        />
      )}

      <UserAccessRequestModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}

// Complete Request Modal Component
function CompleteRequestModal({ 
  request, 
  onComplete, 
  onClose, 
  isLoading 
}: { 
  request: UserAccessRequest; 
  onComplete: (request: UserAccessRequest, actionTaken: string, notes?: string) => void; 
  onClose: () => void; 
  isLoading: boolean; 
}) {
  const [actionTaken, setActionTaken] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (actionTaken.trim()) {
      onComplete(request, actionTaken, notes || undefined);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full" data-testid="modal-complete-request">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold" data-testid="text-complete-modal-title">Complete Request</h3>
          <p className="text-sm text-gray-600">Mark this request as completed</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Action Taken *
            </label>
            <Textarea
              value={actionTaken}
              onChange={(e) => setActionTaken(e.target.value)}
              placeholder="Describe the actions taken to complete this request..."
              required
              data-testid="textarea-action-taken"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes
            </label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional notes or comments..."
              data-testid="textarea-notes"
            />
          </div>
          
          <div className="flex space-x-3 pt-4">
            <Button 
              type="submit" 
              disabled={isLoading || !actionTaken.trim()}
              data-testid="button-confirm-complete"
            >
              {isLoading ? "Completing..." : "Complete Request"}
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              data-testid="button-cancel-complete"
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
