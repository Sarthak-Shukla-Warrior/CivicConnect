import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => undefined } as TrpcContext["res"],
  };
}

describe("CivicConnect civic workflows", () => {
  it("creates a report, records an upvote, and transitions its status", async () => {
    const caller = appRouter.createCaller(createContext());
    const created = await caller.reports.create({
      category: "pothole",
      description: "A deep pothole is blocking the ward office entrance",
      ward: "Swaroop Nagar",
      locality: "Arya Nagar crossing",
    });

    expect(created.ticketId).toMatch(/^KNP-24-/);
    expect(created.status).toBe("submitted");
    expect(created.assignedOfficer).toBe("Unassigned");

    const voted = await caller.reports.vote({ id: created.id });
    expect(voted?.voteCount).toBe(1);

    const updated = await caller.reports.updateStatus({
      id: created.id,
      status: "in_progress",
      note: "Field officer assigned from the municipal queue",
    });
    expect(updated?.status).toBe("in_progress");
  });

  it("returns city analytics, announcements, and SOS acknowledgement", async () => {
    const caller = appRouter.createCaller(createContext());
    const overview = await caller.analytics.overview();
    const announcements = await caller.announcements.list();
    const sos = await caller.sos.create({ latitude: 26.4499, longitude: 80.3319 });

    expect(overview.total).toBeGreaterThan(0);
    expect(overview.categoryCounts).toHaveProperty("waterlogging");
    expect(announcements[0]?.audience).toBe("citywide");
    expect(sos.status).toBe("broadcast");
    expect(sos.location.latitude).toBe(26.4499);
  });
});
