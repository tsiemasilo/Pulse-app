import {
  users,
  userAccessRequests,
  attendanceRecords,
  assets,
  assetAssignments,
  softwareLicenses,
  organizationalStructure,
  workgroups,
  type User,
  type UpsertUser,
  type UserAccessRequest,
  type InsertUserAccessRequest,
  type AttendanceRecord,
  type InsertAttendanceRecord,
  type Asset,
  type InsertAsset,
  type AssetAssignment,
  type InsertAssetAssignment,
  type SoftwareLicense,
  type InsertSoftwareLicense,
  type OrganizationalStructure,
  type InsertOrganizationalStructure,
  type Workgroup,
  type InsertWorkgroup,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, count } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // User Access Request operations
  createUserAccessRequest(request: InsertUserAccessRequest): Promise<UserAccessRequest>;
  getUserAccessRequests(limit?: number): Promise<UserAccessRequest[]>;
  getUserAccessRequestById(id: string): Promise<UserAccessRequest | undefined>;
  updateUserAccessRequest(id: string, updates: Partial<UserAccessRequest>): Promise<UserAccessRequest>;
  getPendingUserAccessRequests(): Promise<UserAccessRequest[]>;
  
  // Attendance operations
  createAttendanceRecord(record: InsertAttendanceRecord): Promise<AttendanceRecord>;
  getAttendanceRecords(userId?: string, date?: Date): Promise<AttendanceRecord[]>;
  updateAttendanceRecord(id: string, updates: Partial<AttendanceRecord>): Promise<AttendanceRecord>;
  getTodayAttendance(): Promise<AttendanceRecord[]>;
  
  // Asset operations
  createAsset(asset: InsertAsset): Promise<Asset>;
  getAssets(): Promise<Asset[]>;
  getAssetById(id: string): Promise<Asset | undefined>;
  updateAsset(id: string, updates: Partial<Asset>): Promise<Asset>;
  getAvailableAssets(): Promise<Asset[]>;
  getCheckedOutAssets(): Promise<Asset[]>;
  
  // Asset assignment operations
  createAssetAssignment(assignment: InsertAssetAssignment): Promise<AssetAssignment>;
  getAssetAssignments(assetId?: string, userId?: string): Promise<AssetAssignment[]>;
  
  // Software License operations
  createSoftwareLicense(license: InsertSoftwareLicense): Promise<SoftwareLicense>;
  getSoftwareLicenses(): Promise<SoftwareLicense[]>;
  getSoftwareLicenseById(id: string): Promise<SoftwareLicense | undefined>;
  updateSoftwareLicense(id: string, updates: Partial<SoftwareLicense>): Promise<SoftwareLicense>;
  
  // Organizational Structure operations
  createOrganizationalStructure(structure: InsertOrganizationalStructure): Promise<OrganizationalStructure>;
  getOrganizationalStructures(): Promise<OrganizationalStructure[]>;
  updateOrganizationalStructure(id: string, updates: Partial<OrganizationalStructure>): Promise<OrganizationalStructure>;
  
  // Workgroup operations
  createWorkgroup(workgroup: InsertWorkgroup): Promise<Workgroup>;
  getWorkgroups(): Promise<Workgroup[]>;
  getWorkgroupById(id: string): Promise<Workgroup | undefined>;
  updateWorkgroup(id: string, updates: Partial<Workgroup>): Promise<Workgroup>;
  
  // User management
  getUsers(): Promise<User[]>;
  
  // Dashboard statistics
  getDashboardStats(): Promise<{
    totalEmployees: number;
    presentToday: number;
    pendingRequests: number;
    assetsCheckedOut: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // User Access Request operations
  async createUserAccessRequest(request: InsertUserAccessRequest): Promise<UserAccessRequest> {
    const [userAccessRequest] = await db
      .insert(userAccessRequests)
      .values(request)
      .returning();
    return userAccessRequest;
  }

  async getUserAccessRequests(limit = 50): Promise<UserAccessRequest[]> {
    return await db
      .select()
      .from(userAccessRequests)
      .orderBy(desc(userAccessRequests.createdAt))
      .limit(limit);
  }

  async getUserAccessRequestById(id: string): Promise<UserAccessRequest | undefined> {
    const [request] = await db
      .select()
      .from(userAccessRequests)
      .where(eq(userAccessRequests.id, id));
    return request;
  }

  async updateUserAccessRequest(id: string, updates: Partial<UserAccessRequest>): Promise<UserAccessRequest> {
    const [request] = await db
      .update(userAccessRequests)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(userAccessRequests.id, id))
      .returning();
    return request;
  }

  async getPendingUserAccessRequests(): Promise<UserAccessRequest[]> {
    return await db
      .select()
      .from(userAccessRequests)
      .where(eq(userAccessRequests.status, 'pending'))
      .orderBy(desc(userAccessRequests.createdAt));
  }

  // Attendance operations
  async createAttendanceRecord(record: InsertAttendanceRecord): Promise<AttendanceRecord> {
    const [attendanceRecord] = await db
      .insert(attendanceRecords)
      .values(record)
      .returning();
    return attendanceRecord;
  }

  async getAttendanceRecords(userId?: string, date?: Date): Promise<AttendanceRecord[]> {
    if (userId && date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      
      return await db
        .select()
        .from(attendanceRecords)
        .where(
          and(
            eq(attendanceRecords.userId, userId),
            gte(attendanceRecords.date, startOfDay),
            lte(attendanceRecords.date, endOfDay)
          )
        )
        .orderBy(desc(attendanceRecords.date));
    } else if (userId) {
      return await db
        .select()
        .from(attendanceRecords)
        .where(eq(attendanceRecords.userId, userId))
        .orderBy(desc(attendanceRecords.date));
    } else if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      
      return await db
        .select()
        .from(attendanceRecords)
        .where(
          and(
            gte(attendanceRecords.date, startOfDay),
            lte(attendanceRecords.date, endOfDay)
          )
        )
        .orderBy(desc(attendanceRecords.date));
    }
    
    return await db
      .select()
      .from(attendanceRecords)
      .orderBy(desc(attendanceRecords.date));
  }

  async updateAttendanceRecord(id: string, updates: Partial<AttendanceRecord>): Promise<AttendanceRecord> {
    const [record] = await db
      .update(attendanceRecords)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(attendanceRecords.id, id))
      .returning();
    return record;
  }

  async getTodayAttendance(): Promise<AttendanceRecord[]> {
    const today = new Date();
    return await this.getAttendanceRecords(undefined, today);
  }

  // Asset operations
  async createAsset(asset: InsertAsset): Promise<Asset> {
    const [newAsset] = await db
      .insert(assets)
      .values(asset)
      .returning();
    return newAsset;
  }

  async getAssets(): Promise<Asset[]> {
    return await db
      .select()
      .from(assets)
      .orderBy(desc(assets.createdAt));
  }

  async getAssetById(id: string): Promise<Asset | undefined> {
    const [asset] = await db
      .select()
      .from(assets)
      .where(eq(assets.id, id));
    return asset;
  }

  async updateAsset(id: string, updates: Partial<Asset>): Promise<Asset> {
    const [asset] = await db
      .update(assets)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(assets.id, id))
      .returning();
    return asset;
  }

  async getAvailableAssets(): Promise<Asset[]> {
    return await db
      .select()
      .from(assets)
      .where(eq(assets.status, 'available'))
      .orderBy(desc(assets.createdAt));
  }

  async getCheckedOutAssets(): Promise<Asset[]> {
    return await db
      .select()
      .from(assets)
      .where(eq(assets.status, 'checked_out'))
      .orderBy(desc(assets.assignedDate));
  }

  // Asset assignment operations
  async createAssetAssignment(assignment: InsertAssetAssignment): Promise<AssetAssignment> {
    const [newAssignment] = await db
      .insert(assetAssignments)
      .values(assignment)
      .returning();
    return newAssignment;
  }

  async getAssetAssignments(assetId?: string, userId?: string): Promise<AssetAssignment[]> {
    if (assetId && userId) {
      return await db
        .select()
        .from(assetAssignments)
        .where(
          and(
            eq(assetAssignments.assetId, assetId),
            eq(assetAssignments.userId, userId)
          )
        )
        .orderBy(desc(assetAssignments.createdAt));
    } else if (assetId) {
      return await db
        .select()
        .from(assetAssignments)
        .where(eq(assetAssignments.assetId, assetId))
        .orderBy(desc(assetAssignments.createdAt));
    } else if (userId) {
      return await db
        .select()
        .from(assetAssignments)
        .where(eq(assetAssignments.userId, userId))
        .orderBy(desc(assetAssignments.createdAt));
    }
    
    return await db
      .select()
      .from(assetAssignments)
      .orderBy(desc(assetAssignments.createdAt));
  }

  // Dashboard statistics
  async getDashboardStats(): Promise<{
    totalEmployees: number;
    presentToday: number;
    pendingRequests: number;
    assetsCheckedOut: number;
  }> {
    // Get total employees
    const [totalEmployeesResult] = await db
      .select({ count: count() })
      .from(users);
    
    // Get pending requests
    const [pendingRequestsResult] = await db
      .select({ count: count() })
      .from(userAccessRequests)
      .where(eq(userAccessRequests.status, 'pending'));
    
    // Get checked out assets
    const [assetsCheckedOutResult] = await db
      .select({ count: count() })
      .from(assets)
      .where(eq(assets.status, 'checked_out'));
    
    // Get today's present attendance
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const [presentTodayResult] = await db
      .select({ count: count() })
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.status, 'present'),
          gte(attendanceRecords.date, today),
          lte(attendanceRecords.date, tomorrow)
        )
      );

    return {
      totalEmployees: totalEmployeesResult.count,
      presentToday: presentTodayResult.count,
      pendingRequests: pendingRequestsResult.count,
      assetsCheckedOut: assetsCheckedOutResult.count,
    };
  }

  // Software License operations
  async createSoftwareLicense(license: InsertSoftwareLicense): Promise<SoftwareLicense> {
    const [newLicense] = await db
      .insert(softwareLicenses)
      .values(license)
      .returning();
    return newLicense;
  }

  async getSoftwareLicenses(): Promise<SoftwareLicense[]> {
    return await db
      .select()
      .from(softwareLicenses)
      .orderBy(desc(softwareLicenses.createdAt));
  }

  async getSoftwareLicenseById(id: string): Promise<SoftwareLicense | undefined> {
    const [license] = await db
      .select()
      .from(softwareLicenses)
      .where(eq(softwareLicenses.id, id));
    return license;
  }

  async updateSoftwareLicense(id: string, updates: Partial<SoftwareLicense>): Promise<SoftwareLicense> {
    const [license] = await db
      .update(softwareLicenses)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(softwareLicenses.id, id))
      .returning();
    return license;
  }

  // Organizational Structure operations
  async createOrganizationalStructure(structure: InsertOrganizationalStructure): Promise<OrganizationalStructure> {
    const [newStructure] = await db
      .insert(organizationalStructure)
      .values(structure)
      .returning();
    return newStructure;
  }

  async getOrganizationalStructures(): Promise<OrganizationalStructure[]> {
    return await db
      .select()
      .from(organizationalStructure)
      .orderBy(desc(organizationalStructure.createdAt));
  }

  async updateOrganizationalStructure(id: string, updates: Partial<OrganizationalStructure>): Promise<OrganizationalStructure> {
    const [structure] = await db
      .update(organizationalStructure)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(organizationalStructure.id, id))
      .returning();
    return structure;
  }

  // Workgroup operations
  async createWorkgroup(workgroup: InsertWorkgroup): Promise<Workgroup> {
    const [newWorkgroup] = await db
      .insert(workgroups)
      .values(workgroup)
      .returning();
    return newWorkgroup;
  }

  async getWorkgroups(): Promise<Workgroup[]> {
    return await db
      .select()
      .from(workgroups)
      .orderBy(desc(workgroups.createdAt));
  }

  async getWorkgroupById(id: string): Promise<Workgroup | undefined> {
    const [workgroup] = await db
      .select()
      .from(workgroups)
      .where(eq(workgroups.id, id));
    return workgroup;
  }

  async updateWorkgroup(id: string, updates: Partial<Workgroup>): Promise<Workgroup> {
    const [workgroup] = await db
      .update(workgroups)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(workgroups.id, id))
      .returning();
    return workgroup;
  }

  // User management
  async getUsers(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt));
  }
}

export const storage = new DatabaseStorage();
