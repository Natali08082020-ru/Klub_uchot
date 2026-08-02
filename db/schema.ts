import { sql } from "drizzle-orm";
import { integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

const timestamps = {
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
};

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role", { enum: ["leader", "administrator"] }).notNull(),
  status: text("status", { enum: ["active", "blocked"] }).notNull().default("active"),
  ...timestamps,
}, (table) => [uniqueIndex("idx_users_email").on(table.email)]);

export const clubGroups = sqliteTable("club_groups", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  ageGroup: text("age_group"),
  status: text("status", { enum: ["active", "archived"] }).notNull().default("active"),
  ...timestamps,
});

export const participants = sqliteTable("participants", {
  id: text("id").primaryKey(),
  lastName: text("last_name").notNull(),
  firstName: text("first_name").notNull(),
  middleName: text("middle_name"),
  birthDate: text("birth_date"),
  status: text("status", { enum: ["active", "expelled", "archived"] }).notNull().default("active"),
  ...timestamps,
});

export const memberships = sqliteTable("memberships", {
  id: text("id").primaryKey(),
  participantId: text("participant_id").notNull().references(() => participants.id),
  clubGroupId: text("club_group_id").notNull().references(() => clubGroups.id),
  validFrom: text("valid_from").notNull(),
  validTo: text("valid_to"),
  status: text("status", { enum: ["active", "suspended", "transferred", "expelled_by_order"] }).notNull(),
  orderNumber: text("order_number"),
  orderDate: text("order_date"),
  ...timestamps,
});

export const activities = sqliteTable("activities", {
  id: text("id").primaryKey(),
  clubGroupId: text("club_group_id").notNull().references(() => clubGroups.id),
  leaderUserId: text("leader_user_id").notNull().references(() => users.id),
  activityType: text("activity_type").notNull(),
  startsAt: text("starts_at").notNull(),
  endsAt: text("ends_at").notNull(),
  topic: text("topic").notNull(),
  content: text("content"),
  placeName: text("place_name").notNull(),
  placeAddress: text("place_address"),
  status: text("status", { enum: ["planned", "completed", "cancelled"] }).notNull().default("planned"),
  ...timestamps,
});

export const attendance = sqliteTable("attendance", {
  id: text("id").primaryKey(),
  activityId: text("activity_id").notNull().references(() => activities.id),
  participantId: text("participant_id").notNull().references(() => participants.id),
  manualStatus: text("manual_status"),
  moroshkaStatus: text("moroshka_status"),
  moroshkaVisitedAt: text("moroshka_visited_at"),
  finalStatus: text("final_status"),
  ...timestamps,
}, (table) => [uniqueIndex("idx_attendance_activity_participant").on(table.activityId, table.participantId)]);

export const contracts = sqliteTable("contracts", {
  id: text("id").primaryKey(),
  participantId: text("participant_id").notNull().references(() => participants.id),
  contractNumber: text("contract_number").notNull(),
  validFrom: text("valid_from").notNull(),
  validTo: text("valid_to"),
  baseAmount: real("base_amount").notNull(),
  discountPercent: real("discount_percent").notNull().default(0),
  status: text("status", { enum: ["draft", "active", "suspended", "completed", "terminated"] }).notNull(),
  ...timestamps,
}, (table) => [uniqueIndex("idx_contract_number").on(table.contractNumber)]);

export const charges = sqliteTable("charges", {
  id: text("id").primaryKey(),
  contractId: text("contract_id").notNull().references(() => contracts.id),
  period: text("period").notNull(),
  amountDue: real("amount_due").notNull(),
  paidAmount: real("paid_amount").notNull().default(0),
  dueOn: text("due_on").notNull(),
  status: text("status", { enum: ["awaiting", "partial", "paid", "overdue", "cancelled"] }).notNull(),
  ...timestamps,
});

export const uploadedFiles = sqliteTable("uploaded_files", {
  id: text("id").primaryKey(),
  storageKey: text("storage_key").notNull(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  category: text("category").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  status: text("status", { enum: ["quarantine", "available", "blocked", "archived"] }).notNull(),
  ...timestamps,
}, (table) => [uniqueIndex("idx_uploaded_files_storage_key").on(table.storageKey)]);

export const moroshkaImports = sqliteTable("moroshka_imports", {
  id: text("id").primaryKey(),
  fileId: text("file_id").notNull().references(() => uploadedFiles.id),
  fileHash: text("file_hash").notNull(),
  status: text("status", { enum: ["processing", "preview_ready", "confirmed", "failed"] }).notNull(),
  totalRows: integer("total_rows").notNull().default(0),
  matchedRows: integer("matched_rows").notNull().default(0),
  duplicateRows: integer("duplicate_rows").notNull().default(0),
  errorRows: integer("error_rows").notNull().default(0),
  ...timestamps,
}, (table) => [uniqueIndex("idx_moroshka_import_hash").on(table.fileHash)]);
