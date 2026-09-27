import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try { _db = drizzle(process.env.DATABASE_URL); } catch (error) { console.warn("[Database] Failed to connect:", error); _db = null; }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;
  for (const field of textFields) {
    if (user[field] !== undefined) { values[field] = user[field] ?? null; updateSet[field] = user[field] ?? null; }
  }
  if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
  if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; } else if (user.openId === ENV.ownerOpenId) { values.role = "super_admin"; updateSet.role = "super_admin"; }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (!Object.keys(updateSet).length) updateSet.lastSignedIn = new Date();
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export type DemoReport = {
  id: number; ticketId: string; category: "pothole" | "garbage" | "waterlogging" | "streetlight" | "other"; description: string; ward: string; locality: string; address: string; status: "submitted" | "under_review" | "assigned" | "in_progress" | "resolved" | "closed" | "reopened"; assignedDept: string; assignedOfficer: string; priorityScore: number; voteCount: number; aiConfidence: number; mapX: number; mapY: number; createdAt: string; updatedAt: string;
};

const seedReports: DemoReport[] = [
  { id: 1, ticketId: "KNP-24-01842", category: "waterlogging", description: "Standing water at the school crossing after every rainfall", ward: "Swaroop Nagar", locality: "Arya Nagar crossing", address: "Mall Road, near GSVM Medical College", status: "in_progress", assignedDept: "Jal Nigam / Drainage", assignedOfficer: "R. Verma", priorityScore: 96, voteCount: 38, aiConfidence: 94, mapX: 62, mapY: 31, createdAt: "2026-09-26T06:45:00.000Z", updatedAt: "2026-09-27T08:15:00.000Z" },
  { id: 2, ticketId: "KNP-24-01837", category: "pothole", description: "Deep pothole making the left lane unsafe for two-wheelers", ward: "Kakadeo", locality: "Rawatpur main road", address: "Rawatpur crossing, Kanpur", status: "assigned", assignedDept: "Roads / PWD", assignedOfficer: "S. Khan", priorityScore: 88, voteCount: 26, aiConfidence: 97, mapX: 43, mapY: 37, createdAt: "2026-09-25T10:20:00.000Z", updatedAt: "2026-09-26T12:00:00.000Z" },
  { id: 3, ticketId: "KNP-24-01828", category: "garbage", description: "Overflowing community bin and loose waste near the market", ward: "Govind Nagar", locality: "Juhi Kalan market", address: "Govind Nagar, Kanpur", status: "under_review", assignedDept: "Sanitation", assignedOfficer: "A. Mishra", priorityScore: 74, voteCount: 19, aiConfidence: 91, mapX: 34, mapY: 68, createdAt: "2026-09-24T07:10:00.000Z", updatedAt: "2026-09-25T09:45:00.000Z" },
  { id: 4, ticketId: "KNP-24-01817", category: "streetlight", description: "Three streetlights are out along the evening bus stop", ward: "Civil Lines", locality: "Naveen Market", address: "Civil Lines, Kanpur", status: "resolved", assignedDept: "Electrical", assignedOfficer: "P. Sharma", priorityScore: 66, voteCount: 12, aiConfidence: 89, mapX: 72, mapY: 54, createdAt: "2026-09-22T16:30:00.000Z", updatedAt: "2026-09-26T17:25:00.000Z" },
  { id: 5, ticketId: "KNP-24-01803", category: "pothole", description: "Road surface has broken down outside the ward office", ward: "Kidwai Nagar", locality: "Block C ward office", address: "Kidwai Nagar, Kanpur", status: "submitted", assignedDept: "Roads / PWD", assignedOfficer: "Unassigned", priorityScore: 59, voteCount: 8, aiConfidence: 95, mapX: 27, mapY: 73, createdAt: "2026-09-21T11:15:00.000Z", updatedAt: "2026-09-21T11:15:00.000Z" },
  { id: 6, ticketId: "KNP-24-01796", category: "garbage", description: "Daily waste collection missed for the past three days", ward: "Kalyanpur", locality: "Awas Vikas 3", address: "Kalyanpur, Kanpur", status: "closed", assignedDept: "Sanitation", assignedOfficer: "N. Singh", priorityScore: 53, voteCount: 21, aiConfidence: 93, mapX: 20, mapY: 28, createdAt: "2026-09-19T08:00:00.000Z", updatedAt: "2026-09-24T15:50:00.000Z" },
  { id: 7, ticketId: "KNP-24-01781", category: "waterlogging", description: "Drain cover is missing beside the residential lane", ward: "Panki", locality: "Panki Power House", address: "Panki, Kanpur", status: "reopened", assignedDept: "Jal Nigam / Drainage", assignedOfficer: "R. Verma", priorityScore: 82, voteCount: 15, aiConfidence: 87, mapX: 12, mapY: 48, createdAt: "2026-09-17T12:42:00.000Z", updatedAt: "2026-09-26T07:20:00.000Z" },
  { id: 8, ticketId: "KNP-24-01768", category: "streetlight", description: "Dark stretch near the railway footbridge", ward: "Chakeri", locality: "Railway footbridge", address: "Chakeri, Kanpur", status: "in_progress", assignedDept: "Electrical", assignedOfficer: "P. Sharma", priorityScore: 71, voteCount: 10, aiConfidence: 92, mapX: 84, mapY: 77, createdAt: "2026-09-15T18:05:00.000Z", updatedAt: "2026-09-25T10:12:00.000Z" },
];

let demoReports = [...seedReports];
let nextReportId = 9;
export async function listDemoReports() { return demoReports.map(report => ({ ...report })); }
export async function createDemoReport(input: { category: DemoReport["category"]; description: string; ward: string; locality: string }) {
  const createdAt = new Date().toISOString();
  const report: DemoReport = { id: nextReportId, ticketId: `KNP-24-0${1842 + nextReportId}`, category: input.category, description: input.description, ward: input.ward, locality: input.locality, address: `${input.locality}, Kanpur`, status: "submitted", assignedDept: input.category === "garbage" ? "Sanitation" : input.category === "streetlight" ? "Electrical" : "Roads / PWD", assignedOfficer: "Unassigned", priorityScore: 61, voteCount: 0, aiConfidence: 86, mapX: 49, mapY: 44, createdAt, updatedAt: createdAt };
  nextReportId += 1; demoReports = [report, ...demoReports]; return report;
}
export async function voteForDemoReport(id: number) { demoReports = demoReports.map(report => report.id === id ? { ...report, voteCount: report.voteCount + 1, priorityScore: report.priorityScore + 2 } : report); return demoReports.find(report => report.id === id); }
export async function updateDemoReportStatus(id: number, status: DemoReport["status"]) { demoReports = demoReports.map(report => report.id === id ? { ...report, status, updatedAt: new Date().toISOString() } : report); return demoReports.find(report => report.id === id); }
export async function getDemoOverview() {
  const total = demoReports.length; const closed = demoReports.filter(report => report.status === "closed" || report.status === "resolved").length; const open = total - closed;
  const categoryCounts = demoReports.reduce<Record<string, number>>((acc, report) => { acc[report.category] = (acc[report.category] ?? 0) + 1; return acc; }, {});
  return { total, open, closed, resolutionRate: Math.round((closed / total) * 100), avgResolutionHours: 38, slaBreaches: 7, categoryCounts, weeklyTrend: [18, 24, 21, 29, 27, 34, 31] };
}
export async function listDemoAnnouncements() { return [{ id: 1, title: "Monsoon response update", body: "Drain desilting teams are on extended shifts across 12 waterlogging hotspots.", audience: "citywide", publishedAt: "2026-09-27T04:30:00.000Z" }, { id: 2, title: "Ward camp this Saturday", body: "Citizen facilitation desk at Swaroop Nagar Community Hall, 10:00–14:00.", audience: "Swaroop Nagar", publishedAt: "2026-09-26T11:00:00.000Z" }]; }
