import {
  users,
  userAccessRequests,
  attendanceRecords,
  assets,
  assetAssignments,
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
}

export const storage = new DatabaseStorage();
