import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Workgroup, User } from "@shared/schema";

const workgroupSchema = z.object({
  name: z.string().min(1, "Workgroup name is required"),
  description: z.string().optional(),
  department: z.string().min(1, "Department is required"),
  parentWorkgroupId: z.string().optional(),
  managerId: z.string().optional(),
  teamLeaderId: z.string().optional(),
  functionalPurpose: z.string().optional(),
  resourceRequirements: z.string().optional(),
});

type WorkgroupFormData = z.infer<typeof workgroupSchema>;

export default function WorkgroupManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: workgroups = [], isLoading } = useQuery<Workgroup[]>({
    queryKey: ["/api/workgroups"],
    retry: false,
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["/api/users"],
    retry: false,
  });

  const form = useForm<WorkgroupFormData>({
    resolver: zodResolver(workgroupSchema),
    defaultValues: {
      name: "",
      description: "",
      department: "",
      parentWorkgroupId: "",
      managerId: "",
      teamLeaderId: "",
      functionalPurpose: "",
      resourceRequirements: "",
    },
  });

  const createWorkgroupMutation = useMutation({
    mutationFn: async (data: WorkgroupFormData) => {
      await apiRequest("/api/workgroups", "POST", {
        ...data,
        isActive: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workgroups"] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Workgroup created successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create workgroup",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: WorkgroupFormData) => {
    createWorkgroupMutation.mutate(data);
  };

  const getStatusBadge = (isActive: boolean) => {
    return isActive 
      ? <Badge className="bg-green-100 text-green-800">Active</Badge>
      : <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>;
  };

  const getUserName = (userId: string) => {
    const user = users.find((u: User) => u.id === userId);
    return user ? `${user.firstName} ${user.lastName}` : "Unknown";
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Workgroup Management</h1>
        </div>
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  const departments = [...new Set(workgroups.map((w: Workgroup) => w.department).filter(Boolean))];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Workgroup Management</h1>
          <p className="text-gray-600">Organize teams and manage functional groups</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-workgroup">
              <i className="fas fa-plus mr-2"></i>
              Add Workgroup
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Workgroup</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Workgroup Name</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-workgroup-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="department"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Department</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-department" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea {...field} data-testid="textarea-description" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="parentWorkgroupId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Parent Workgroup (Optional)</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-parent-workgroup">
                            <SelectValue placeholder="Select parent workgroup" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="">None</SelectItem>
                          {workgroups.map((workgroup: Workgroup) => (
                            <SelectItem key={workgroup.id} value={workgroup.id}>
                              {workgroup.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="managerId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Manager</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-manager">
                              <SelectValue placeholder="Select manager" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="">None</SelectItem>
                            {users
                              .filter((user: User) => user.role === "manager" || user.role === "admin")
                              .map((user: User) => (
                                <SelectItem key={user.id} value={user.id}>
                                  {user.firstName} {user.lastName}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="teamLeaderId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Team Leader</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-team-leader">
                              <SelectValue placeholder="Select team leader" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="">None</SelectItem>
                            {users.map((user: User) => (
                              <SelectItem key={user.id} value={user.id}>
                                {user.firstName} {user.lastName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="functionalPurpose"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Functional Purpose</FormLabel>
                      <FormControl>
                        <Textarea {...field} data-testid="textarea-functional-purpose" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="resourceRequirements"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Resource Requirements</FormLabel>
                      <FormControl>
                        <Textarea {...field} data-testid="textarea-resource-requirements" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createWorkgroupMutation.isPending}
                    data-testid="button-save-workgroup"
                  >
                    {createWorkgroupMutation.isPending ? "Creating..." : "Create Workgroup"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="workgroups">All Workgroups</TabsTrigger>
          <TabsTrigger value="hierarchy">Hierarchy</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Workgroups</CardTitle>
                <i className="fas fa-sitemap text-blue-600"></i>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-total-workgroups">
                  {workgroups.length}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Groups</CardTitle>
                <i className="fas fa-check-circle text-green-600"></i>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-active-workgroups">
                  {workgroups.filter((w: Workgroup) => w.isActive).length}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Departments</CardTitle>
                <i className="fas fa-building text-purple-600"></i>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-department-count">
                  {departments.length}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Parent Groups</CardTitle>
                <i className="fas fa-layer-group text-orange-600"></i>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-parent-groups">
                  {workgroups.filter((w: Workgroup) => !w.parentWorkgroupId).length}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="workgroups" className="space-y-4">
          {workgroups.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <i className="fas fa-sitemap text-gray-400 text-4xl mb-4"></i>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No workgroups found</h3>
                <p className="text-gray-600 mb-4">Get started by creating your first workgroup.</p>
                <Button onClick={() => setIsDialogOpen(true)} data-testid="button-add-first-workgroup">
                  <i className="fas fa-plus mr-2"></i>
                  Add Workgroup
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {workgroups.map((workgroup: Workgroup) => (
                <Card key={workgroup.id} data-testid={`card-workgroup-${workgroup.id}`}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{workgroup.name}</CardTitle>
                        <CardDescription>{workgroup.department}</CardDescription>
                      </div>
                      {getStatusBadge(workgroup.isActive)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Manager:</span>
                        <br />
                        {workgroup.managerId ? getUserName(workgroup.managerId) : "Not assigned"}
                      </div>
                      <div>
                        <span className="font-medium">Team Leader:</span>
                        <br />
                        {workgroup.teamLeaderId ? getUserName(workgroup.teamLeaderId) : "Not assigned"}
                      </div>
                    </div>
                    
                    {workgroup.description && (
                      <div className="mt-4">
                        <span className="font-medium">Description:</span>
                        <p className="text-sm mt-1">{workgroup.description}</p>
                      </div>
                    )}
                    
                    {workgroup.functionalPurpose && (
                      <div className="mt-4">
                        <span className="font-medium">Functional Purpose:</span>
                        <p className="text-sm mt-1">{workgroup.functionalPurpose}</p>
                      </div>
                    )}
                    
                    {workgroup.resourceRequirements && (
                      <div className="mt-4">
                        <span className="font-medium">Resource Requirements:</span>
                        <p className="text-sm mt-1">{workgroup.resourceRequirements}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="hierarchy" className="space-y-4">
          {(() => {
            const parentGroups = workgroups.filter((w: Workgroup) => !w.parentWorkgroupId);
            const getChildren = (parentId: string) => workgroups.filter((w: Workgroup) => w.parentWorkgroupId === parentId);

            return parentGroups.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <i className="fas fa-layer-group text-gray-400 text-4xl mb-4"></i>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No hierarchy defined</h3>
                  <p className="text-gray-600">Create workgroups to establish organizational hierarchy.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {parentGroups.map((parent: Workgroup) => {
                  const children = getChildren(parent.id);
                  return (
                    <Card key={parent.id} data-testid={`card-hierarchy-${parent.id}`}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg flex items-center">
                              <i className="fas fa-layer-group mr-2 text-blue-600"></i>
                              {parent.name}
                            </CardTitle>
                            <CardDescription>{parent.department}</CardDescription>
                          </div>
                          {getStatusBadge(parent.isActive)}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
                          <div>
                            <span className="font-medium">Manager:</span>
                            <br />
                            {parent.managerId ? getUserName(parent.managerId) : "Not assigned"}
                          </div>
                          <div>
                            <span className="font-medium">Team Leader:</span>
                            <br />
                            {parent.teamLeaderId ? getUserName(parent.teamLeaderId) : "Not assigned"}
                          </div>
                        </div>
                        
                        {children.length > 0 && (
                          <div>
                            <h4 className="font-medium mb-3">Sub-workgroups:</h4>
                            <div className="grid gap-2">
                              {children.map((child: Workgroup) => (
                                <div 
                                  key={child.id} 
                                  className="flex items-center justify-between p-3 bg-gray-50 rounded-md border-l-4 border-l-blue-200"
                                  data-testid={`card-child-workgroup-${child.id}`}
                                >
                                  <div className="flex items-center">
                                    <i className="fas fa-sitemap mr-2 text-gray-600"></i>
                                    <div>
                                      <div className="font-medium">{child.name}</div>
                                      <div className="text-sm text-gray-600">{child.department}</div>
                                    </div>
                                  </div>
                                  {getStatusBadge(child.isActive)}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            );
          })()}
        </TabsContent>
      </Tabs>
    </div>
  );
}