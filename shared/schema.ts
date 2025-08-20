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
  'available',
  'unavailable', 
  'break',
  'lunch',
  'training',
  'meeting',
  'end_of_shift',
  'absent',
  'sick',
  'leave',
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

export const licenseStatusEnum = pgEnum('license_status', [
  'active',
  'expired',
  'pending_renewal',
  'cancelled'
]);

export const employmentStatusEnum = pgEnum('employment_status', [
  'active',
  'inactive', 
  'terminated',
  'on_leave',
  'contractor'
]);

export const securityClearanceEnum = pgEnum('security_clearance', [
  'public',
  'internal',
  'confidential',
  'restricted'
]);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").default("user"), // user, manager, admin
  employeeId: varchar("employee_id").unique(),
  department: varchar("department"),
  position: varchar("position"),
  title: varchar("title"),
  location: varchar("location"),
  contactInformation: varchar("contact_information"),
  hireDate: timestamp("hire_date"),
  employmentStatus: employmentStatusEnum("employment_status").default('active'),
  securityClearance: securityClearanceEnum("security_clearance").default('public'),
  managerId: varchar("manager_id"),
  teamLeaderId: varchar("team_leader_id"),
  workgroupIds: text("workgroup_ids").array().default(sql`'{}'`),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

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

// Software Licenses
export const softwareLicenses = pgTable("software_licenses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  softwareName: varchar("software_name").notNull(),
  licenseKey: varchar("license_key"),
  vendor: varchar("vendor").notNull(),
  licenseType: varchar("license_type"), // user, device, concurrent
  totalLicenses: integer("total_licenses").notNull(),
  usedLicenses: integer("used_licenses").default(0),
  availableLicenses: integer("available_licenses").notNull(),
  purchaseDate: timestamp("purchase_date"),
  expirationDate: timestamp("expiration_date"),
  renewalDate: timestamp("renewal_date"),
  cost: varchar("cost"),
  department: varchar("department"),
  status: licenseStatusEnum("status").default('active'),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Software License Assignments
export const softwareLicenseAssignments = pgTable("software_license_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  licenseId: varchar("license_id").notNull(),
  userId: varchar("user_id").notNull(),
  assignedBy: varchar("assigned_by").notNull(),
  assignedDate: timestamp("assigned_date").defaultNow(),
  revokedDate: timestamp("revoked_date"),
  reason: text("reason"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Workgroups/Teams
export const workgroups = pgTable("workgroups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull().unique(),
  description: text("description"),
  department: varchar("department"),
  parentWorkgroupId: varchar("parent_workgroup_id"),
  managerId: varchar("manager_id"),
  teamLeaderId: varchar("team_leader_id"),
  functionalPurpose: text("functional_purpose"),
  resourceRequirements: text("resource_requirements"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Workgroup Memberships
export const workgroupMemberships = pgTable("workgroup_memberships", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workgroupId: varchar("workgroup_id").notNull(),
  userId: varchar("user_id").notNull(),
  role: varchar("role"), // member, lead, admin
  assignedBy: varchar("assigned_by").notNull(),
  assignedDate: timestamp("assigned_date").defaultNow(),
  removedDate: timestamp("removed_date"),
  isTemporary: boolean("is_temporary").default(false),
  endDate: timestamp("end_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Organizational Structure for Head Count
export const organizationalStructure = pgTable("organizational_structure", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  department: varchar("department").notNull(),
  location: varchar("location").notNull(),
  currentHeadcount: integer("current_headcount").default(0),
  budgetedHeadcount: integer("budgeted_headcount").default(0),
  actualCost: varchar("actual_cost"),
  budgetedCost: varchar("budgeted_cost"),
  managerId: varchar("manager_id"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Title/Position Templates
export const positionTemplates = pgTable("position_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull().unique(),
  department: varchar("department"),
  securityClearanceRequired: securityClearanceEnum("security_clearance_required").default('public'),
  permissionTemplates: text("permission_templates").array().default(sql`'{}'`),
  systemAccess: text("system_access").array().default(sql`'{}'`),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  manager: one(users, {
    fields: [users.managerId],
    references: [users.id],
  }),
  teamLeader: one(users, {
    fields: [users.teamLeaderId],
    references: [users.id],
  }),
  subordinates: many(users),
  accessRequests: many(userAccessRequests),
  attendanceRecords: many(attendanceRecords),
  assignedAssets: many(assets),
  assetAssignments: many(assetAssignments),
  licenseAssignments: many(softwareLicenseAssignments),
  workgroupMemberships: many(workgroupMemberships),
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

export const softwareLicensesRelations = relations(softwareLicenses, ({ many }) => ({
  assignments: many(softwareLicenseAssignments),
}));

export const softwareLicenseAssignmentsRelations = relations(softwareLicenseAssignments, ({ one }) => ({
  license: one(softwareLicenses, {
    fields: [softwareLicenseAssignments.licenseId],
    references: [softwareLicenses.id],
  }),
  user: one(users, {
    fields: [softwareLicenseAssignments.userId],
    references: [users.id],
  }),
  assignedByUser: one(users, {
    fields: [softwareLicenseAssignments.assignedBy],
    references: [users.id],
  }),
}));

export const workgroupsRelations = relations(workgroups, ({ one, many }) => ({
  manager: one(users, {
    fields: [workgroups.managerId],
    references: [users.id],
  }),
  teamLeader: one(users, {
    fields: [workgroups.teamLeaderId],
    references: [users.id],
  }),
  parentWorkgroup: one(workgroups, {
    fields: [workgroups.parentWorkgroupId],
    references: [workgroups.id],
  }),
  subWorkgroups: many(workgroups),
  memberships: many(workgroupMemberships),
}));

export const workgroupMembershipsRelations = relations(workgroupMemberships, ({ one }) => ({
  workgroup: one(workgroups, {
    fields: [workgroupMemberships.workgroupId],
    references: [workgroups.id],
  }),
  user: one(users, {
    fields: [workgroupMemberships.userId],
    references: [users.id],
  }),
  assignedByUser: one(users, {
    fields: [workgroupMemberships.assignedBy],
    references: [users.id],
  }),
}));

export const organizationalStructureRelations = relations(organizationalStructure, ({ one }) => ({
  manager: one(users, {
    fields: [organizationalStructure.managerId],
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

export const insertSoftwareLicenseSchema = createInsertSchema(softwareLicenses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSoftwareLicenseAssignmentSchema = createInsertSchema(softwareLicenseAssignments).omit({
  id: true,
  createdAt: true,
});

export const insertWorkgroupSchema = createInsertSchema(workgroups).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWorkgroupMembershipSchema = createInsertSchema(workgroupMemberships).omit({
  id: true,
  createdAt: true,
});

export const insertOrganizationalStructureSchema = createInsertSchema(organizationalStructure).omit({
  id: true,
  updatedAt: true,
});

export const insertPositionTemplateSchema = createInsertSchema(positionTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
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
export type InsertSoftwareLicense = z.infer<typeof insertSoftwareLicenseSchema>;
export type SoftwareLicense = typeof softwareLicenses.$inferSelect;
export type InsertSoftwareLicenseAssignment = z.infer<typeof insertSoftwareLicenseAssignmentSchema>;
export type SoftwareLicenseAssignment = typeof softwareLicenseAssignments.$inferSelect;
export type InsertWorkgroup = z.infer<typeof insertWorkgroupSchema>;
export type Workgroup = typeof workgroups.$inferSelect;
export type InsertWorkgroupMembership = z.infer<typeof insertWorkgroupMembershipSchema>;
export type WorkgroupMembership = typeof workgroupMemberships.$inferSelect;
export type InsertOrganizationalStructure = z.infer<typeof insertOrganizationalStructureSchema>;
export type OrganizationalStructure = typeof organizationalStructure.$inferSelect;
export type InsertPositionTemplate = z.infer<typeof insertPositionTemplateSchema>;
export type PositionTemplate = typeof positionTemplates.$inferSelect;
