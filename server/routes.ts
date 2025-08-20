import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertUserAccessRequestSchema, 
  insertAttendanceRecordSchema, 
  insertAssetSchema, 
  insertAssetAssignmentSchema,
  insertSoftwareLicenseSchema,
  insertOrganizationalStructureSchema,
  insertWorkgroupSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard routes
  app.get('/api/dashboard/stats', isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard statistics" });
    }
  });

  // User Access Request routes
  app.post('/api/user-access-requests', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const validatedData = insertUserAccessRequestSchema.parse({
        ...req.body,
        requestedBy: userId,
        requestedByName: user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.email,
        requestedByPosition: user.position,
        contactEmail: user.email,
      });

      const request = await storage.createUserAccessRequest(validatedData);
      res.status(201).json(request);
    } catch (error) {
      console.error("Error creating user access request:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to create request" });
    }
  });

  app.get('/api/user-access-requests', isAuthenticated, async (req, res) => {
    try {
      const requests = await storage.getUserAccessRequests();
      res.json(requests);
    } catch (error) {
      console.error("Error fetching user access requests:", error);
      res.status(500).json({ message: "Failed to fetch requests" });
    }
  });

  app.get('/api/user-access-requests/pending', isAuthenticated, async (req, res) => {
    try {
      const requests = await storage.getPendingUserAccessRequests();
      res.json(requests);
    } catch (error) {
      console.error("Error fetching pending requests:", error);
      res.status(500).json({ message: "Failed to fetch pending requests" });
    }
  });

  app.get('/api/user-access-requests/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const request = await storage.getUserAccessRequestById(id);
      
      if (!request) {
        return res.status(404).json({ message: "Request not found" });
      }
      
      res.json(request);
    } catch (error) {
      console.error("Error fetching user access request:", error);
      res.status(500).json({ message: "Failed to fetch request" });
    }
  });

  app.patch('/api/user-access-requests/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      const updates = {
        ...req.body,
        administratorName: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.email,
        updatedAt: new Date(),
      };

      if (req.body.status === 'completed') {
        updates.actionCompletedDate = new Date();
      }

      const request = await storage.updateUserAccessRequest(id, updates);
      res.json(request);
    } catch (error) {
      console.error("Error updating user access request:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to update request" });
    }
  });

  // Attendance routes
  app.post('/api/attendance', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertAttendanceRecordSchema.parse({
        ...req.body,
        recordedBy: userId,
      });

      const record = await storage.createAttendanceRecord(validatedData);
      res.status(201).json(record);
    } catch (error) {
      console.error("Error creating attendance record:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to create attendance record" });
    }
  });

  app.get('/api/attendance', isAuthenticated, async (req, res) => {
    try {
      const { userId, date } = req.query;
      const dateObj = date ? new Date(date as string) : undefined;
      const records = await storage.getAttendanceRecords(userId as string, dateObj);
      res.json(records);
    } catch (error) {
      console.error("Error fetching attendance records:", error);
      res.status(500).json({ message: "Failed to fetch attendance records" });
    }
  });

  app.get('/api/attendance/today', isAuthenticated, async (req, res) => {
    try {
      const records = await storage.getTodayAttendance();
      res.json(records);
    } catch (error) {
      console.error("Error fetching today's attendance:", error);
      res.status(500).json({ message: "Failed to fetch today's attendance" });
    }
  });

  app.patch('/api/attendance/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const record = await storage.updateAttendanceRecord(id, req.body);
      res.json(record);
    } catch (error) {
      console.error("Error updating attendance record:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to update attendance record" });
    }
  });

  // Asset routes
  app.post('/api/assets', isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertAssetSchema.parse(req.body);
      const asset = await storage.createAsset(validatedData);
      res.status(201).json(asset);
    } catch (error) {
      console.error("Error creating asset:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to create asset" });
    }
  });

  app.get('/api/assets', isAuthenticated, async (req, res) => {
    try {
      const assets = await storage.getAssets();
      res.json(assets);
    } catch (error) {
      console.error("Error fetching assets:", error);
      res.status(500).json({ message: "Failed to fetch assets" });
    }
  });

  app.get('/api/assets/available', isAuthenticated, async (req, res) => {
    try {
      const assets = await storage.getAvailableAssets();
      res.json(assets);
    } catch (error) {
      console.error("Error fetching available assets:", error);
      res.status(500).json({ message: "Failed to fetch available assets" });
    }
  });

  app.get('/api/assets/checked-out', isAuthenticated, async (req, res) => {
    try {
      const assets = await storage.getCheckedOutAssets();
      res.json(assets);
    } catch (error) {
      console.error("Error fetching checked out assets:", error);
      res.status(500).json({ message: "Failed to fetch checked out assets" });
    }
  });

  app.patch('/api/assets/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const asset = await storage.updateAsset(id, req.body);
      res.json(asset);
    } catch (error) {
      console.error("Error updating asset:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to update asset" });
    }
  });

  // Asset assignment routes
  app.post('/api/asset-assignments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertAssetAssignmentSchema.parse({
        ...req.body,
        assignedBy: userId,
      });

      const assignment = await storage.createAssetAssignment(validatedData);
      
      // Update asset status to checked_out
      await storage.updateAsset(validatedData.assetId, {
        status: 'checked_out',
        assignedToUserId: validatedData.userId,
        assignedDate: new Date(),
      });

      res.status(201).json(assignment);
    } catch (error) {
      console.error("Error creating asset assignment:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to create asset assignment" });
    }
  });

  app.get('/api/asset-assignments', isAuthenticated, async (req, res) => {
    try {
      const { assetId, userId } = req.query;
      const assignments = await storage.getAssetAssignments(assetId as string, userId as string);
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching asset assignments:", error);
      res.status(500).json({ message: "Failed to fetch asset assignments" });
    }
  });

  // Software License routes
  app.post('/api/software-licenses', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertSoftwareLicenseSchema.parse({
        ...req.body,
        addedBy: userId,
      });

      const license = await storage.createSoftwareLicense(validatedData);
      res.status(201).json(license);
    } catch (error) {
      console.error("Error creating software license:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to create software license" });
    }
  });

  app.get('/api/software-licenses', isAuthenticated, async (req, res) => {
    try {
      const licenses = await storage.getSoftwareLicenses();
      res.json(licenses);
    } catch (error) {
      console.error("Error fetching software licenses:", error);
      res.status(500).json({ message: "Failed to fetch software licenses" });
    }
  });

  app.patch('/api/software-licenses/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const license = await storage.updateSoftwareLicense(id, req.body);
      res.json(license);
    } catch (error) {
      console.error("Error updating software license:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to update software license" });
    }
  });

  // Organizational Structure routes
  app.post('/api/organizational-structure', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertOrganizationalStructureSchema.parse({
        ...req.body,
        updatedBy: userId,
      });

      const structure = await storage.createOrganizationalStructure(validatedData);
      res.status(201).json(structure);
    } catch (error) {
      console.error("Error creating organizational structure:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to create organizational structure" });
    }
  });

  app.get('/api/organizational-structure', isAuthenticated, async (req, res) => {
    try {
      const structures = await storage.getOrganizationalStructures();
      res.json(structures);
    } catch (error) {
      console.error("Error fetching organizational structures:", error);
      res.status(500).json({ message: "Failed to fetch organizational structures" });
    }
  });

  app.patch('/api/organizational-structure/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const structure = await storage.updateOrganizationalStructure(id, req.body);
      res.json(structure);
    } catch (error) {
      console.error("Error updating organizational structure:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to update organizational structure" });
    }
  });

  // Workgroup routes
  app.post('/api/workgroups', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertWorkgroupSchema.parse(req.body);
      const workgroup = await storage.createWorkgroup(validatedData);
      res.status(201).json(workgroup);
    } catch (error) {
      console.error("Error creating workgroup:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to create workgroup" });
    }
  });

  app.get('/api/workgroups', isAuthenticated, async (req, res) => {
    try {
      const workgroups = await storage.getWorkgroups();
      res.json(workgroups);
    } catch (error) {
      console.error("Error fetching workgroups:", error);
      res.status(500).json({ message: "Failed to fetch workgroups" });
    }
  });

  app.patch('/api/workgroups/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const workgroup = await storage.updateWorkgroup(id, req.body);
      res.json(workgroup);
    } catch (error) {
      console.error("Error updating workgroup:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to update workgroup" });
    }
  });

  // Users route
  app.get('/api/users', isAuthenticated, async (req, res) => {
    try {
      const users = await storage.getUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
