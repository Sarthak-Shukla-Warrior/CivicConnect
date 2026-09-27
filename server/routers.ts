import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import {
  createDemoReport,
  getDemoOverview,
  listDemoAnnouncements,
  listDemoReports,
  updateDemoReportStatus,
  voteForDemoReport,
} from "./db";

const categorySchema = z.enum(["pothole", "garbage", "waterlogging", "streetlight", "other"]);
const statusSchema = z.enum(["submitted", "under_review", "assigned", "in_progress", "resolved", "closed", "reopened"]);

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  reports: router({
    list: publicProcedure.input(z.object({ scope: z.string().optional() }).optional()).query(() => listDemoReports()),
    create: publicProcedure.input(z.object({
      category: categorySchema,
      description: z.string().min(8).max(500),
      ward: z.string().min(2),
      locality: z.string().min(2),
    })).mutation(({ input }) => createDemoReport(input)),
    vote: publicProcedure.input(z.object({ id: z.number().int() })).mutation(({ input }) => voteForDemoReport(input.id)),
    updateStatus: publicProcedure.input(z.object({ id: z.number().int(), status: statusSchema, note: z.string().optional() })).mutation(({ input }) => updateDemoReportStatus(input.id, input.status)),
  }),
  analytics: router({
    overview: publicProcedure.query(() => getDemoOverview()),
  }),
  announcements: router({
    list: publicProcedure.query(() => listDemoAnnouncements()),
  }),
  sos: router({
    create: publicProcedure.input(z.object({ latitude: z.number(), longitude: z.number() })).mutation(({ input }) => ({
      id: `SOS-${Date.now()}`,
      status: "broadcast",
      location: input,
      message: "Emergency alert broadcast to Kanpur dispatch",
    })),
  }),
});

export type AppRouter = typeof appRouter;
