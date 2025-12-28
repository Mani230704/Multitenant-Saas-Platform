import { Router } from "express";
import { requireAuth, requireRole } from "../auth/passport.js";
import { Tenant } from "../models/Tenant.js";
import { UsageLog } from "../models/UsageLog.js";
import { Insight } from "../models/Insight.js";
import { generateWeeklyInsightsLLM } from "../services/ai/weeklyInsights.js";

const router = Router();

// Helper: get week range (last 7 days)
function getWeekRangeISO() {
  const end = new Date();
  const start = new Date(end.getTime() - 7 * 24 * 3600 * 1000);
  const toISO = (d) => d.toISOString().slice(0, 10);
  return { weekStartISO: toISO(start), weekEndISO: toISO(end), start, end };
}

router.get("/latest", requireAuth, async (req, res, next) => {
  try {
    const tenantId = req.tenant.tenantId;
    const insight = await Insight.findOne({ tenantId }).sort({ createdAt: -1 }).lean();
    res.json({ insight: insight || null });
  } catch (e) {
    next(e);
  }
});

/**
 * Generate weekly insights (admin only)
 * - Computes metrics from usage logs
 * - Calls OpenAI/Claude
 * - Stores Insight
 */
router.post("/generate-weekly", requireAuth, requireRole("admin"), async (req, res, next) => {
  try {
    const tenantId = req.tenant.tenantId;
    const tenant = await Tenant.findOne({ tenantId }).lean();

    const { weekStartISO, weekEndISO, start, end } = getWeekRangeISO();

    // Pull usage logs last 7 days
    const logs = await UsageLog.find({
      tenantId,
      createdAt: { $gte: start, $lte: end }
    }).lean();

    const totalEvents = logs.length;
    const apiCalls = logs.filter(l => l.eventType === "API_CALL").length;
    const pageViews = logs.filter(l => l.eventType === "PAGE_VIEW").length;

    // Simple anomaly proxy: errors (status >= 400)
    const errors = logs.filter(l => l.eventType === "API_CALL" && (l.status ?? 200) >= 400).length;

    const routeCounts = {};
    const pageCounts = {};
    for (const l of logs) {
      if (l.eventType === "API_CALL") routeCounts[l.route || ""] = (routeCounts[l.route || ""] || 0) + 1;
      if (l.eventType === "PAGE_VIEW") pageCounts[l.page || ""] = (pageCounts[l.page || ""] || 0) + 1;
    }

    const topRoutes = Object.entries(routeCounts).map(([route, count]) => ({ route, count }))
      .sort((a,b)=>b.count-a.count).slice(0, 5);

    const topPages = Object.entries(pageCounts).map(([page, count]) => ({ page, count }))
      .sort((a,b)=>b.count-a.count).slice(0, 5);

    const metrics = { totalEvents, apiCalls, pageViews, errors };

    const summaryMarkdown = await generateWeeklyInsightsLLM({
      tenantName: tenant?.orgName || tenantId,
      weekStartISO,
      weekEndISO,
      metrics,
      topRoutes,
      topPages
    });

    const saved = await Insight.findOneAndUpdate(
      { tenantId, weekStartISO },
      { $set: { tenantId, weekStartISO, weekEndISO, metrics, summaryMarkdown } },
      { upsert: true, new: true }
    );

    res.json({ ok: true, insight: saved });
  } catch (e) {
    next(e);
  }
});

export default router;
