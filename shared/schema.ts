import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  pgEnum,
  boolean,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").default("user"), // user, manager, admin
  department: varchar("department"),
  position: varchar("position"),
  managerId: varchar("manager_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Enums
export const requestTypeEnum = pgEnum('request_type', [
  'new_access',
  'role_change', 
  'termination',
  'add_workgroup',
  'remove_workgroup'
]);

export const requestStatusEnum = pgEnum('request_status', [
  'pending',
  'approved',
  'rejected',
  'completed'
]);

export const attendanceStatusEnum = pgEnum('attendance_status', [
  'present',
  'absent',
  'leave',
  'sick_leave',
  'vacation',
  'moved_temp',
  'moved_perm'
]);

export const assetStatusEnum = pgEnum('asset_status', [
  'available',
  'checked_out',
  'maintenance',
  'missing',
  'retired'
]);

// User Access Requests
export const userAccessRequests = pgTable("user_access_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requestType: requestTypeEnum("request_type").notNull(),
  requestDate: timestamp("request_date").defaultNow(),
  requestedBy: varchar("requested_by").notNull(), // user id
  requestedByName: varchar("requested_by_name").notNull(),
  requestedByPosition: varchar("requested_by_position"),
  contactEmail: varchar("contact_email").notNull(),
  contactPhone: varchar("contact_phone"),
  
  // User details
  fullName: varchar("full_name").notNull(),
  employeeId: varchar("employee_id"),
  position: varchar("position"),
  department: varchar("department"),
  managerId: varchar("manager_id"),
  managerName: varchar("manager_name"),
  managerContact: varchar("manager_contact"),
  userLocation: varchar("user_location"),
  
  // Access details
  systemsToAccess: text("systems_to_access").array(),
  accessLevel: varchar("access_level"),
  reasonForAccess: text("reason_for_access"),
  
  // Workgroup details
  workgroupName: varchar("workgroup_name"),
  workgroupRole: varchar("workgroup_role"),
  duration: varchar("duration"),
  
  // Termination details
  terminationDate: timestamp("termination_date"),
  terminationReason: text("termination_reason"),
  ticketsReassigned: boolean("tickets_reassigned"),
  
  // Status and approvals
  status: requestStatusEnum("status").default('pending'),
  actionTaken: text("action_taken"),
  actionCompletedDate: timestamp("action_completed_date"),
  administratorName: varchar("administrator_name"),
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Attendance records
export const attendanceRecords = pgTable("attendance_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  date: timestamp("date").notNull(),
  status: attendanceStatusEnum("status").notNull(),
  comment: text("comment"),
  newTeam: varchar("new_team"),
  recordedBy: varchar("recorded_by"), // manager/TL who recorded this
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Assets (laptops, etc.)
export const assets = pgTable("assets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  assetTag: varchar("asset_tag").unique().notNull(), // LAP-2847
  assetType: varchar("asset_type").notNull(), // laptop, desktop, etc.
  brand: varchar("brand"),
  model: varchar("model"),
  serialNumber: varchar("serial_number"),
  status: assetStatusEnum("status").default('available'),
  assignedToUserId: varchar("assigned_to_user_id"),
  assignedDate: timestamp("assigned_date"),
  returnedDate: timestamp("returned_date"),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Asset assignments history
export const assetAssignments = pgTable("asset_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  assetId: varchar("asset_id").notNull(),
  userId: varchar("user_id").notNull(),
  assignedBy: varchar("assigned_by").notNull(), // manager who assigned
  assignedDate: timestamp("assigned_date").defaultNow(),
  returnedDate: timestamp("returned_date"),
  reason: text("reason"),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  manager: one(users, {
    fields: [users.managerId],
    references: [users.id],
  }),
  subordinates: many(users),
  accessRequests: many(userAccessRequests),
  attendanceRecords: many(attendanceRecords),
  assignedAssets: many(assets),
  assetAssignments: many(assetAssignments),
}));

export const userAccessRequestsRelations = relations(userAccessRequests, ({ one }) => ({
  requestedByUser: one(users, {
    fields: [userAccessRequests.requestedBy],
    references: [users.id],
  }),
  manager: one(users, {
    fields: [userAccessRequests.managerId],
    references: [users.id],
  }),
}));

export const attendanceRecordsRelations = relations(attendanceRecords, ({ one }) => ({
  user: one(users, {
    fields: [attendanceRecords.userId],
    references: [users.id],
  }),
  recordedByUser: one(users, {
    fields: [attendanceRecords.recordedBy],
    references: [users.id],
  }),
}));

export const assetsRelations = relations(assets, ({ one, many }) => ({
  assignedToUser: one(users, {
    fields: [assets.assignedToUserId],
    references: [users.id],
  }),
  assignments: many(assetAssignments),
}));

export const assetAssignmentsRelations = relations(assetAssignments, ({ one }) => ({
  asset: one(assets, {
    fields: [assetAssignments.assetId],
    references: [assets.id],
  }),
  user: one(users, {
    fields: [assetAssignments.userId],
    references: [users.id],
  }),
  assignedByUser: one(users, {
    fields: [assetAssignments.assignedBy],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserAccessRequestSchema = createInsertSchema(userAccessRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAttendanceRecordSchema = createInsertSchema(attendanceRecords).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAssetSchema = createInsertSchema(assets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAssetAssignmentSchema = createInsertSchema(assetAssignments).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUserAccessRequest = z.infer<typeof insertUserAccessRequestSchema>;
export type UserAccessRequest = typeof userAccessRequests.$inferSelect;
export type InsertAttendanceRecord = z.infer<typeof insertAttendanceRecordSchema>;
export type AttendanceRecord = typeof attendanceRecords.$inferSelect;
export type InsertAsset = z.infer<typeof insertAssetSchema>;
export type Asset = typeof assets.$inferSelect;
export type InsertAssetAssignment = z.infer<typeof insertAssetAssignmentSchema>;
export type AssetAssignment = typeof assetAssignments.$inferSelect;
