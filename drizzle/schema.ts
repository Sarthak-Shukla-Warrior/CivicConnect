import { int, json, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const userRoles = ["user", "citizen", "admin", "gov_official", "super_admin"] as const;
export const reportCategories = ["pothole", "garbage", "waterlogging", "streetlight", "other"] as const;
export const reportStatuses = ["submitted", "under_review", "assigned", "in_progress", "resolved", "closed", "reopened"] as const;

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", userRoles).default("citizen").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const departments = mysqlTable("departments", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  zone: varchar("zone", { length: 80 }).notNull(),
  contactOfficer: varchar("contactOfficer", { length: 120 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const reports = mysqlTable("reports", {
  id: int("id").autoincrement().primaryKey(),
  ticketId: varchar("ticketId", { length: 32 }).notNull().unique(),
  reporterId: int("reporterId"),
  category: mysqlEnum("category", reportCategories).notNull(),
  description: text("description").notNull(),
  photoUrl: text("photoUrl"),
  address: text("address"),
  locality: varchar("locality", { length: 120 }),
  ward: varchar("ward", { length: 120 }).notNull(),
  latitude: varchar("latitude", { length: 24 }).notNull(),
  longitude: varchar("longitude", { length: 24 }).notNull(),
  status: mysqlEnum("status", reportStatuses).default("submitted").notNull(),
  assignedDept: varchar("assignedDept", { length: 120 }),
  assignedOfficerId: int("assignedOfficerId"),
  assignedOfficerName: varchar("assignedOfficerName", { length: 120 }),
  priorityScore: int("priorityScore").default(0).notNull(),
  voteCount: int("voteCount").default(0).notNull(),
  duplicateOfReportId: int("duplicateOfReportId"),
  aiTags: json("aiTags").$type<string[]>(),
  aiConfidenceScore: int("aiConfidenceScore"),
  resolutionReportUrl: text("resolutionReportUrl"),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  resolvedAt: timestamp("resolvedAt"),
});

export const votes = mysqlTable("votes", {
  id: int("id").autoincrement().primaryKey(),
  reportId: int("reportId").notNull(),
  userId: int("userId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const statusLogs = mysqlTable("status_logs", {
  id: int("id").autoincrement().primaryKey(),
  reportId: int("reportId").notNull(),
  fromStatus: varchar("fromStatus", { length: 40 }),
  toStatus: varchar("toStatus", { length: 40 }).notNull(),
  changedBy: int("changedBy"),
  note: text("note"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const announcements = mysqlTable("announcements", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 180 }).notNull(),
  body: text("body").notNull(),
  audience: varchar("audience", { length: 80 }).default("citywide").notNull(),
  publishedAt: timestamp("publishedAt").defaultNow().notNull(),
  publishedBy: int("publishedBy"),
});

export const sosAlerts = mysqlTable("sos_alerts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  latitude: varchar("latitude", { length: 24 }).notNull(),
  longitude: varchar("longitude", { length: 24 }).notNull(),
  status: varchar("status", { length: 40 }).default("broadcast").notNull(),
  respondingUnit: varchar("respondingUnit", { length: 120 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Report = typeof reports.$inferSelect;
export type InsertReport = typeof reports.$inferInsert;
