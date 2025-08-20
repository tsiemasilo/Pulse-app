import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Asset, AssetAssignment } from "@shared/schema";

export default function AssetManagement() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isAddingAsset, setIsAddingAsset] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [viewMode, setViewMode] = useState<"table" | "cards">("cards");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: assets, isLoading } = useQuery({
    queryKey: ["/api/assets"],
  });

  const { data: assignments } = useQuery({
    queryKey: ["/api/asset-assignments"],
  });

  const createAssetMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/assets", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Asset created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/assets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setIsAddingAsset(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create asset",
        variant: "destructive",
      });
    },
  });

  const updateAssetMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return await apiRequest("PATCH", `/api/assets/${id}`, data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Asset updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/assets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setSelectedAsset(null);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update asset",
        variant: "destructive",
      });
    },
  });

  const createAssignmentMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/asset-assignments", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Asset assigned successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/assets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/asset-assignments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setIsAssigning(false);
      setSelectedAsset(null);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to assign asset",
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available':
        return <Badge className="bg-success/10 text-success border-success/20" data-testid="badge-status-available">Available</Badge>;
      case 'checked_out':
        return <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20" data-testid="badge-status-checked-out">Checked Out</Badge>;
      case 'maintenance':
        return <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20" data-testid="badge-status-maintenance">Maintenance</Badge>;
      case 'missing':
        return <Badge variant="outline" className="bg-error/10 text-error border-error/20" data-testid="badge-status-missing">Missing</Badge>;
      case 'retired':
        return <Badge variant="outline" className="bg-gray-100 text-gray-600 border-gray-200" data-testid="badge-status-retired">Retired</Badge>;
      default:
        return <Badge variant="outline" data-testid="badge-status-unknown">{status}</Badge>;
    }
  };

  const handleCheckIn = (asset: Asset) => {
    updateAssetMutation.mutate({
      id: asset.id,
      data: {
        status: 'available',
        assignedToUserId: null,
        returnedDate: new Date(),
      },
    });
  };

  const handleCheckOut = (asset: Asset) => {
    setSelectedAsset(asset);
    setIsAssigning(true);
  };

  const filteredAssets = Array.isArray(assets) ? assets.filter((asset: any) => {
    if (statusFilter === "all") return true;
    return asset.status === statusFilter;
  }) : [];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Asset Management</h1>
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
        <h1 className="text-2xl font-bold" data-testid="text-page-title">Asset Management</h1>
        <Button onClick={() => setIsAddingAsset(true)} data-testid="button-add-asset">
          <i className="fas fa-plus mr-2"></i>
          Add Asset
        </Button>
      </div>

      {/* Filters and View Toggle */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div>
                <Label htmlFor="status-filter">Filter by Status</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40" data-testid="select-status-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Assets</SelectItem>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="checked_out">Checked Out</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="missing">Missing</SelectItem>
                    <SelectItem value="retired">Retired</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="text-sm text-gray-600">
                <i className="fas fa-info-circle mr-1"></i>
                Showing {filteredAssets.length} of {Array.isArray(assets) ? assets.length : 0} assets
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant={viewMode === "cards" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("cards")}
                data-testid="button-view-cards"
              >
                <i className="fas fa-th-large mr-1"></i>
                Cards
              </Button>
              <Button
                variant={viewMode === "table" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("table")}
                data-testid="button-view-table"
              >
                <i className="fas fa-table mr-1"></i>
                Table
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assets Display */}
      <Tabs defaultValue="assets" className="space-y-4">
        <TabsList>
          <TabsTrigger value="assets" data-testid="tab-assets">Assets</TabsTrigger>
          <TabsTrigger value="assignments" data-testid="tab-assignments">Assignment History</TabsTrigger>
        </TabsList>

        <TabsContent value="assets" className="space-y-4">
          {viewMode === "cards" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAssets.map((asset: any) => (
                <Card key={asset.id} className="bg-surface" data-testid={`card-asset-${asset.id}`}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg" data-testid={`text-asset-tag-${asset.id}`}>
                          {asset.assetTag}
                        </CardTitle>
                        <p className="text-sm text-secondary" data-testid={`text-asset-type-${asset.id}`}>
                          {asset.assetType} - {asset.brand} {asset.model}
                        </p>
                      </div>
                      {getStatusBadge(asset.status)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      {asset.serialNumber && (
                        <p><span className="font-medium">Serial:</span> {asset.serialNumber}</p>
                      )}
                      {asset.assignedToUserId && (
                        <p><span className="font-medium">Assigned to:</span> {asset.assignedToUserId}</p>
                      )}
                      {asset.assignedDate && (
                        <p><span className="font-medium">Since:</span> {new Date(asset.assignedDate).toLocaleDateString()}</p>
                      )}
                      {asset.comment && (
                        <p><span className="font-medium">Comment:</span> {asset.comment}</p>
                      )}
                    </div>
                    
                    <div className="flex space-x-2 mt-4">
                      {asset.status === 'available' && (
                        <Button
                          onClick={() => handleCheckOut(asset)}
                          size="sm"
                          className="flex-1"
                          data-testid={`button-check-out-${asset.id}`}
                        >
                          <i className="fas fa-arrow-right mr-1"></i>
                          Check Out
                        </Button>
                      )}
                      {asset.status === 'checked_out' && (
                        <Button
                          onClick={() => handleCheckIn(asset)}
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          disabled={updateAssetMutation.isPending}
                          data-testid={`button-check-in-${asset.id}`}
                        >
                          <i className="fas fa-arrow-left mr-1"></i>
                          Check In
                        </Button>
                      )}
                      <Button
                        onClick={() => setSelectedAsset(asset)}
                        size="sm"
                        variant="outline"
                        data-testid={`button-edit-${asset.id}`}
                      >
                        <i className="fas fa-edit"></i>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Asset Tag</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Brand/Model</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Assigned To</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAssets.map((asset: any) => (
                      <TableRow key={asset.id} data-testid={`row-asset-${asset.id}`}>
                        <TableCell className="font-medium" data-testid={`cell-tag-${asset.id}`}>
                          {asset.assetTag}
                        </TableCell>
                        <TableCell data-testid={`cell-type-${asset.id}`}>
                          {asset.assetType}
                        </TableCell>
                        <TableCell data-testid={`cell-brand-${asset.id}`}>
                          {asset.brand} {asset.model}
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(asset.status)}
                        </TableCell>
                        <TableCell data-testid={`cell-assigned-${asset.id}`}>
                          {asset.assignedToUserId || '-'}
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-1">
                            {asset.status === 'available' && (
                              <Button
                                onClick={() => handleCheckOut(asset)}
                                size="sm"
                                data-testid={`button-checkout-table-${asset.id}`}
                              >
                                Check Out
                              </Button>
                            )}
                            {asset.status === 'checked_out' && (
                              <Button
                                onClick={() => handleCheckIn(asset)}
                                size="sm"
                                variant="outline"
                                disabled={updateAssetMutation.isPending}
                                data-testid={`button-checkin-table-${asset.id}`}
                              >
                                Check In
                              </Button>
                            )}
                            <Button
                              onClick={() => setSelectedAsset(asset)}
                              size="sm"
                              variant="outline"
                              data-testid={`button-edit-table-${asset.id}`}
                            >
                              <i className="fas fa-edit"></i>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {filteredAssets.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <i className="fas fa-laptop text-4xl text-gray-400 mb-4"></i>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Assets Found</h3>
                <p className="text-gray-500 mb-4">
                  {statusFilter === "all" 
                    ? "Get started by adding your first asset." 
                    : `No assets found with status: ${statusFilter}`}
                </p>
                <Button onClick={() => setIsAddingAsset(true)} data-testid="button-add-first-asset">
                  <i className="fas fa-plus mr-2"></i>
                  Add First Asset
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="assignments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Assignment History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Array.isArray(assignments) ? assignments.slice(0, 10).map((assignment: any) => (
                  <div 
                    key={assignment.id} 
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                    data-testid={`card-assignment-${assignment.id}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-4">
                        <div>
                          <p className="font-medium text-gray-900" data-testid={`text-assignment-asset-${assignment.id}`}>
                            Asset: {assignment.assetId}
                          </p>
                          <p className="text-sm text-gray-600" data-testid={`text-assignment-user-${assignment.id}`}>
                            Assigned to: {assignment.userId}
                          </p>
                          <p className="text-sm text-gray-600" data-testid={`text-assignment-date-${assignment.id}`}>
                            {new Date(assignment.assignedDate).toLocaleDateString()}
                            {assignment.returnedDate && (
                              <> - {new Date(assignment.returnedDate).toLocaleDateString()}</>
                            )}
                          </p>
                        </div>
                      </div>
                      {assignment.comment && (
                        <p className="text-sm text-gray-700 mt-2" data-testid={`text-assignment-comment-${assignment.id}`}>
                          <i className="fas fa-comment text-xs mr-1"></i>
                          {assignment.comment}
                        </p>
                      )}
                    </div>
                    <Badge 
                      variant="outline" 
                      className={assignment.returnedDate ? "bg-gray-100 text-gray-600" : "bg-success/10 text-success"}
                      data-testid={`badge-assignment-status-${assignment.id}`}
                    >
                      {assignment.returnedDate ? 'Returned' : 'Active'}
                    </Badge>
                  </div>
                )) : []}
                
                {(!Array.isArray(assignments) || assignments.length === 0) && (
                  <div className="text-center py-8">
                    <i className="fas fa-history text-2xl text-gray-400 mb-2"></i>
                    <p>No assignment history available</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Asset Modal */}
      {isAddingAsset && (
        <AddAssetModal
          onSave={(data) => createAssetMutation.mutate(data)}
          onClose={() => setIsAddingAsset(false)}
          isLoading={createAssetMutation.isPending}
        />
      )}

      {/* Edit Asset Modal */}
      {selectedAsset && !isAssigning && (
        <EditAssetModal
          asset={selectedAsset}
          onSave={(data) => updateAssetMutation.mutate({ id: selectedAsset.id, data })}
          onClose={() => setSelectedAsset(null)}
          isLoading={updateAssetMutation.isPending}
        />
      )}

      {/* Assign Asset Modal */}
      {isAssigning && selectedAsset && (
        <AssignAssetModal
          asset={selectedAsset}
          onAssign={(data) => createAssignmentMutation.mutate({ ...data, assetId: selectedAsset.id })}
          onClose={() => {
            setIsAssigning(false);
            setSelectedAsset(null);
          }}
          isLoading={createAssignmentMutation.isPending}
        />
      )}
    </div>
  );
}

// Add Asset Modal Component
function AddAssetModal({
  onSave,
  onClose,
  isLoading,
}: {
  onSave: (data: any) => void;
  onClose: () => void;
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    assetTag: '',
    assetType: 'laptop',
    brand: '',
    model: '',
    serialNumber: '',
    status: 'available',
    comment: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.assetTag && formData.assetType) {
      onSave(formData);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="modal-add-asset">
        <DialogHeader>
          <DialogTitle data-testid="text-add-asset-title">Add New Asset</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="assetTag">Asset Tag *</Label>
            <Input
              id="assetTag"
              value={formData.assetTag}
              onChange={(e) => setFormData(prev => ({ ...prev, assetTag: e.target.value }))}
              placeholder="LAP-2847"
              required
              data-testid="input-asset-tag"
            />
          </div>

          <div>
            <Label htmlFor="assetType">Asset Type *</Label>
            <Select value={formData.assetType} onValueChange={(value) => setFormData(prev => ({ ...prev, assetType: value }))}>
              <SelectTrigger data-testid="select-asset-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="laptop">Laptop</SelectItem>
                <SelectItem value="desktop">Desktop</SelectItem>
                <SelectItem value="tablet">Tablet</SelectItem>
                <SelectItem value="phone">Phone</SelectItem>
                <SelectItem value="monitor">Monitor</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="brand">Brand</Label>
            <Input
              id="brand"
              value={formData.brand}
              onChange={(e) => setFormData(prev => ({ ...prev, brand: e.target.value }))}
              placeholder="Dell, HP, Apple, etc."
              data-testid="input-brand"
            />
          </div>

          <div>
            <Label htmlFor="model">Model</Label>
            <Input
              id="model"
              value={formData.model}
              onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
              placeholder="Latitude 7420, MacBook Pro, etc."
              data-testid="input-model"
            />
          </div>

          <div>
            <Label htmlFor="serialNumber">Serial Number</Label>
            <Input
              id="serialNumber"
              value={formData.serialNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, serialNumber: e.target.value }))}
              placeholder="Enter serial number"
              data-testid="input-serial-number"
            />
          </div>

          <div>
            <Label htmlFor="comment">Comment</Label>
            <Textarea
              id="comment"
              value={formData.comment}
              onChange={(e) => setFormData(prev => ({ ...prev, comment: e.target.value }))}
              placeholder="Additional notes..."
              data-testid="textarea-asset-comment"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <Button 
              type="submit" 
              disabled={isLoading || !formData.assetTag}
              data-testid="button-save-asset"
            >
              {isLoading ? "Creating..." : "Create Asset"}
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              data-testid="button-cancel-asset"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Edit Asset Modal Component
function EditAssetModal({
  asset,
  onSave,
  onClose,
  isLoading,
}: {
  asset: Asset;
  onSave: (data: any) => void;
  onClose: () => void;
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    assetTag: asset.assetTag,
    assetType: asset.assetType,
    brand: asset.brand || '',
    model: asset.model || '',
    serialNumber: asset.serialNumber || '',
    status: asset.status,
    comment: asset.comment || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="modal-edit-asset">
        <DialogHeader>
          <DialogTitle data-testid="text-edit-asset-title">Edit Asset</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="assetTag">Asset Tag *</Label>
            <Input
              id="assetTag"
              value={formData.assetTag}
              onChange={(e) => setFormData(prev => ({ ...prev, assetTag: e.target.value }))}
              required
              data-testid="input-edit-asset-tag"
            />
          </div>

          <div>
            <Label htmlFor="status">Status</Label>
            <Select value={formData.status} onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}>
              <SelectTrigger data-testid="select-edit-asset-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="checked_out">Checked Out</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
                <SelectItem value="missing">Missing</SelectItem>
                <SelectItem value="retired">Retired</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="brand">Brand</Label>
            <Input
              id="brand"
              value={formData.brand}
              onChange={(e) => setFormData(prev => ({ ...prev, brand: e.target.value }))}
              data-testid="input-edit-brand"
            />
          </div>

          <div>
            <Label htmlFor="model">Model</Label>
            <Input
              id="model"
              value={formData.model}
              onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
              data-testid="input-edit-model"
            />
          </div>

          <div>
            <Label htmlFor="comment">Comment</Label>
            <Textarea
              id="comment"
              value={formData.comment}
              onChange={(e) => setFormData(prev => ({ ...prev, comment: e.target.value }))}
              placeholder="Additional notes..."
              data-testid="textarea-edit-comment"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <Button 
              type="submit" 
              disabled={isLoading}
              data-testid="button-update-asset"
            >
              {isLoading ? "Updating..." : "Update Asset"}
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              data-testid="button-cancel-edit"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Assign Asset Modal Component
function AssignAssetModal({
  asset,
  onAssign,
  onClose,
  isLoading,
}: {
  asset: Asset;
  onAssign: (data: any) => void;
  onClose: () => void;
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    userId: '',
    reason: '',
    comment: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.userId) {
      onAssign(formData);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="modal-assign-asset">
        <DialogHeader>
          <DialogTitle data-testid="text-assign-asset-title">
            Assign Asset: {asset.assetTag}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="userId">User ID *</Label>
            <Input
              id="userId"
              value={formData.userId}
              onChange={(e) => setFormData(prev => ({ ...prev, userId: e.target.value }))}
              placeholder="Enter user ID"
              required
              data-testid="input-assign-user-id"
            />
          </div>

          <div>
            <Label htmlFor="reason">Reason</Label>
            <Textarea
              id="reason"
              value={formData.reason}
              onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
              placeholder="Reason for assignment..."
              data-testid="textarea-assign-reason"
            />
          </div>

          <div>
            <Label htmlFor="comment">Comment</Label>
            <Textarea
              id="comment"
              value={formData.comment}
              onChange={(e) => setFormData(prev => ({ ...prev, comment: e.target.value }))}
              placeholder="Additional comments..."
              data-testid="textarea-assign-comment"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <Button 
              type="submit" 
              disabled={isLoading || !formData.userId}
              data-testid="button-confirm-assign"
            >
              {isLoading ? "Assigning..." : "Assign Asset"}
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              data-testid="button-cancel-assign"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
