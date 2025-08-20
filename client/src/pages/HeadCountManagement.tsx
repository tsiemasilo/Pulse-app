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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { OrganizationalStructure, User } from "@shared/schema";

const headcountSchema = z.object({
  department: z.string().min(1, "Department is required"),
  location: z.string().min(1, "Location is required"),
  budgetedHeadcount: z.number().min(0, "Budgeted headcount must be 0 or greater"),
  budgetedCost: z.string().optional(),
  managerId: z.string().optional(),
});

type HeadcountFormData = z.infer<typeof headcountSchema>;

export default function HeadCountManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: headcountData = [], isLoading } = useQuery<OrganizationalStructure[]>({
    queryKey: ["/api/organizational-structure"],
    retry: false,
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["/api/users"],
    retry: false,
  });

  const form = useForm<HeadcountFormData>({
    resolver: zodResolver(headcountSchema),
    defaultValues: {
      department: "",
      location: "",
      budgetedHeadcount: 0,
      budgetedCost: "",
      managerId: "",
    },
  });

  const createHeadcountMutation = useMutation({
    mutationFn: async (data: HeadcountFormData) => {
      await apiRequest("/api/organizational-structure", "POST", {
        ...data,
        currentHeadcount: 0,
        actualCost: "0",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/organizational-structure"] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Organizational unit created successfully",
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
        description: "Failed to create organizational unit",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: HeadcountFormData) => {
    createHeadcountMutation.mutate(data);
  };

  const getUtilizationBadge = (current: number, budgeted: number) => {
    if (budgeted === 0) return <Badge variant="secondary">No Budget</Badge>;
    
    const percentage = (current / budgeted) * 100;
    if (percentage <= 80) {
      return <Badge className="bg-green-100 text-green-800">Under Budget</Badge>;
    } else if (percentage <= 100) {
      return <Badge className="bg-yellow-100 text-yellow-800">At Capacity</Badge>;
    } else {
      return <Badge className="bg-red-100 text-red-800">Over Budget</Badge>;
    }
  };

  const totalCurrentHeadcount = headcountData.reduce((sum: number, item: OrganizationalStructure) => sum + item.currentHeadcount, 0);
  const totalBudgetedHeadcount = headcountData.reduce((sum: number, item: OrganizationalStructure) => sum + item.budgetedHeadcount, 0);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Head Count Management</h1>
        </div>
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Head Count Management</h1>
          <p className="text-gray-600">Monitor workforce capacity across departments and locations</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-department">
              <i className="fas fa-plus mr-2"></i>
              Add Department
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>Add Organizational Unit</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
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
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-location" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="budgetedHeadcount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Budgeted Headcount</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field} 
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-budgeted-headcount"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="budgetedCost"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Budgeted Cost</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="$100,000" data-testid="input-budgeted-cost" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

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
                    disabled={createHeadcountMutation.isPending}
                    data-testid="button-save-department"
                  >
                    {createHeadcountMutation.isPending ? "Creating..." : "Create Unit"}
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
          <TabsTrigger value="departments">By Department</TabsTrigger>
          <TabsTrigger value="locations">By Location</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Current Headcount</CardTitle>
                <i className="fas fa-users text-blue-600"></i>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-current-headcount">
                  {totalCurrentHeadcount}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Budgeted Headcount</CardTitle>
                <i className="fas fa-chart-bar text-green-600"></i>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-budgeted-headcount">
                  {totalBudgetedHeadcount}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Utilization</CardTitle>
                <i className="fas fa-percentage text-purple-600"></i>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-utilization">
                  {totalBudgetedHeadcount > 0 
                    ? Math.round((totalCurrentHeadcount / totalBudgetedHeadcount) * 100)
                    : 0}%
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Departments</CardTitle>
                <i className="fas fa-building text-orange-600"></i>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-department-count">
                  {new Set(headcountData.map((item: OrganizationalStructure) => item.department)).size}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="departments" className="space-y-4">
          {headcountData.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <i className="fas fa-building text-gray-400 text-4xl mb-4"></i>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No departments found</h3>
                <p className="text-gray-600 mb-4">Get started by adding your first organizational unit.</p>
                <Button onClick={() => setIsDialogOpen(true)} data-testid="button-add-first-department">
                  <i className="fas fa-plus mr-2"></i>
                  Add Department
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {headcountData.map((item: OrganizationalStructure) => (
                <Card key={item.id} data-testid={`card-department-${item.id}`}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{item.department}</CardTitle>
                        <CardDescription>{item.location}</CardDescription>
                      </div>
                      {getUtilizationBadge(item.currentHeadcount, item.budgetedHeadcount)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Current:</span>
                        <br />
                        {item.currentHeadcount} employees
                      </div>
                      <div>
                        <span className="font-medium">Budgeted:</span>
                        <br />
                        {item.budgetedHeadcount} employees
                      </div>
                      <div>
                        <span className="font-medium">Utilization:</span>
                        <br />
                        {item.budgetedHeadcount > 0 
                          ? Math.round((item.currentHeadcount / item.budgetedHeadcount) * 100)
                          : 0}%
                      </div>
                      <div>
                        <span className="font-medium">Budget:</span>
                        <br />
                        {item.budgetedCost || "Not set"}
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span>Capacity</span>
                        <span>{item.currentHeadcount} / {item.budgetedHeadcount}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            item.budgetedHeadcount === 0 
                              ? 'bg-gray-400'
                              : (item.currentHeadcount / item.budgetedHeadcount) <= 1 
                                ? 'bg-green-600' 
                                : 'bg-red-600'
                          }`}
                          style={{ 
                            width: item.budgetedHeadcount > 0 
                              ? `${Math.min((item.currentHeadcount / item.budgetedHeadcount) * 100, 100)}%` 
                              : '0%' 
                          }}
                        ></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="locations" className="space-y-4">
          {(() => {
            const locationGroups = headcountData.reduce((acc: any, item: OrganizationalStructure) => {
              if (!acc[item.location]) {
                acc[item.location] = {
                  location: item.location,
                  departments: [],
                  totalCurrent: 0,
                  totalBudgeted: 0,
                };
              }
              acc[item.location].departments.push(item);
              acc[item.location].totalCurrent += item.currentHeadcount;
              acc[item.location].totalBudgeted += item.budgetedHeadcount;
              return acc;
            }, {});

            return Object.values(locationGroups).map((location: any) => (
              <Card key={location.location} data-testid={`card-location-${location.location}`}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{location.location}</CardTitle>
                      <CardDescription>{location.departments.length} department(s)</CardDescription>
                    </div>
                    {getUtilizationBadge(location.totalCurrent, location.totalBudgeted)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 text-sm mb-4">
                    <div>
                      <span className="font-medium">Current:</span>
                      <br />
                      {location.totalCurrent} employees
                    </div>
                    <div>
                      <span className="font-medium">Budgeted:</span>
                      <br />
                      {location.totalBudgeted} employees
                    </div>
                    <div>
                      <span className="font-medium">Utilization:</span>
                      <br />
                      {location.totalBudgeted > 0 
                        ? Math.round((location.totalCurrent / location.totalBudgeted) * 100)
                        : 0}%
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium">Departments:</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {location.departments.map((dept: OrganizationalStructure) => (
                        <div key={dept.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                          <span className="text-sm">{dept.department}</span>
                          <span className="text-sm font-medium">
                            {dept.currentHeadcount}/{dept.budgetedHeadcount}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ));
          })()}
        </TabsContent>
      </Tabs>
    </div>
  );
}