import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertUserAccessRequestSchema, insertAttendanceRecordSchema, insertAssetSchema, insertAssetAssignmentSchema } from "@shared/schema";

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

  const httpServer = createServer(app);
  return httpServer;
}
