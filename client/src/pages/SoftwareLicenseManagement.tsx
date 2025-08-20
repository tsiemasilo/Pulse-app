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
import type { SoftwareLicense } from "@shared/schema";

const licenseSchema = z.object({
  softwareName: z.string().min(1, "Software name is required"),
  vendor: z.string().min(1, "Vendor is required"),
  licenseType: z.string().min(1, "License type is required"),
  totalLicenses: z.number().min(1, "Must have at least 1 license"),
  cost: z.string().optional(),
  department: z.string().optional(),
  expirationDate: z.string().optional(),
  notes: z.string().optional(),
});

type LicenseFormData = z.infer<typeof licenseSchema>;

export default function SoftwareLicenseManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: licenses = [], isLoading } = useQuery<SoftwareLicense[]>({
    queryKey: ["/api/software-licenses"],
    retry: false,
  });

  const form = useForm<LicenseFormData>({
    resolver: zodResolver(licenseSchema),
    defaultValues: {
      softwareName: "",
      vendor: "",
      licenseType: "user",
      totalLicenses: 1,
      cost: "",
      department: "",
      expirationDate: "",
      notes: "",
    },
  });

  const createLicenseMutation = useMutation({
    mutationFn: async (data: LicenseFormData) => {
      const licenseData = {
        ...data,
        availableLicenses: data.totalLicenses,
        usedLicenses: 0,
        expirationDate: data.expirationDate ? new Date(data.expirationDate) : null,
      };
      await apiRequest("/api/software-licenses", "POST", licenseData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/software-licenses"] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Software license created successfully",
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
        description: "Failed to create license",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: LicenseFormData) => {
    createLicenseMutation.mutate(data);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case "expired":
        return <Badge className="bg-red-100 text-red-800">Expired</Badge>;
      case "pending_renewal":
        return <Badge className="bg-yellow-100 text-yellow-800">Pending Renewal</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Software License Management</h1>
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
          <h1 className="text-3xl font-bold">Software License Management</h1>
          <p className="text-gray-600">Manage software licenses and compliance</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-license">
              <i className="fas fa-plus mr-2"></i>
              Add License
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add Software License</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="softwareName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Software Name</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-software-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="vendor"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vendor</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-vendor" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="licenseType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>License Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-license-type">
                              <SelectValue placeholder="Select license type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="user">Per User</SelectItem>
                            <SelectItem value="device">Per Device</SelectItem>
                            <SelectItem value="concurrent">Concurrent</SelectItem>
                            <SelectItem value="site">Site License</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="totalLicenses"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Total Licenses</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field} 
                            onChange={(e) => field.onChange(parseInt(e.target.value))}
                            data-testid="input-total-licenses"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="cost"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cost</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="$1,000" data-testid="input-cost" />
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
                  name="expirationDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Expiration Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} data-testid="input-expiration-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Textarea {...field} data-testid="textarea-notes" />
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
                    disabled={createLicenseMutation.isPending}
                    data-testid="button-save-license"
                  >
                    {createLicenseMutation.isPending ? "Creating..." : "Create License"}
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
          <TabsTrigger value="licenses">All Licenses</TabsTrigger>
          <TabsTrigger value="expiring">Expiring Soon</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Licenses</CardTitle>
                <i className="fas fa-key text-blue-600"></i>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-total-licenses">
                  {licenses.reduce((sum: number, license: SoftwareLicense) => sum + license.totalLicenses, 0)}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Used Licenses</CardTitle>
                <i className="fas fa-user-check text-green-600"></i>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-used-licenses">
                  {licenses.reduce((sum: number, license: SoftwareLicense) => sum + license.usedLicenses, 0)}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Available</CardTitle>
                <i className="fas fa-check-circle text-green-600"></i>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-available-licenses">
                  {licenses.reduce((sum: number, license: SoftwareLicense) => sum + license.availableLicenses, 0)}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
                <i className="fas fa-exclamation-triangle text-yellow-600"></i>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-expiring-licenses">
                  {licenses.filter((license: SoftwareLicense) => {
                    if (!license.expirationDate) return false;
                    const expirationDate = new Date(license.expirationDate);
                    const thirtyDaysFromNow = new Date();
                    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
                    return expirationDate <= thirtyDaysFromNow;
                  }).length}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="licenses" className="space-y-4">
          {licenses.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <i className="fas fa-key text-gray-400 text-4xl mb-4"></i>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No licenses found</h3>
                <p className="text-gray-600 mb-4">Get started by adding your first software license.</p>
                <Button onClick={() => setIsDialogOpen(true)} data-testid="button-add-first-license">
                  <i className="fas fa-plus mr-2"></i>
                  Add License
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {licenses.map((license: SoftwareLicense) => (
                <Card key={license.id} data-testid={`card-license-${license.id}`}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{license.softwareName}</CardTitle>
                        <CardDescription>by {license.vendor}</CardDescription>
                      </div>
                      {getStatusBadge(license.status)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="font-medium">License Type:</span>
                        <br />
                        {license.licenseType}
                      </div>
                      <div>
                        <span className="font-medium">Usage:</span>
                        <br />
                        {license.usedLicenses} / {license.totalLicenses}
                      </div>
                      <div>
                        <span className="font-medium">Department:</span>
                        <br />
                        {license.department || "N/A"}
                      </div>
                      <div>
                        <span className="font-medium">Expires:</span>
                        <br />
                        {license.expirationDate 
                          ? new Date(license.expirationDate).toLocaleDateString()
                          : "Never"
                        }
                      </div>
                    </div>
                    {license.notes && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-md">
                        <span className="font-medium">Notes:</span>
                        <p className="text-sm mt-1">{license.notes}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="expiring" className="space-y-4">
          {licenses.filter((license: SoftwareLicense) => {
            if (!license.expirationDate) return false;
            const expirationDate = new Date(license.expirationDate);
            const thirtyDaysFromNow = new Date();
            thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
            return expirationDate <= thirtyDaysFromNow;
          }).length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <i className="fas fa-check-circle text-green-400 text-4xl mb-4"></i>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No licenses expiring soon</h3>
                <p className="text-gray-600">All your licenses are up to date.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {licenses
                .filter((license: SoftwareLicense) => {
                  if (!license.expirationDate) return false;
                  const expirationDate = new Date(license.expirationDate);
                  const thirtyDaysFromNow = new Date();
                  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
                  return expirationDate <= thirtyDaysFromNow;
                })
                .map((license: SoftwareLicense) => (
                  <Card key={license.id} className="border-l-4 border-l-yellow-500" data-testid={`card-expiring-license-${license.id}`}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{license.softwareName}</CardTitle>
                          <CardDescription>by {license.vendor}</CardDescription>
                        </div>
                        <Badge className="bg-yellow-100 text-yellow-800">
                          Expires {license.expirationDate ? new Date(license.expirationDate).toLocaleDateString() : "Unknown"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex justify-between items-center">
                        <div className="text-sm">
                          <span className="font-medium">Usage:</span> {license.usedLicenses} / {license.totalLicenses}
                        </div>
                        <Button size="sm" variant="outline" data-testid={`button-renew-${license.id}`}>
                          <i className="fas fa-sync mr-2"></i>
                          Renew
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}