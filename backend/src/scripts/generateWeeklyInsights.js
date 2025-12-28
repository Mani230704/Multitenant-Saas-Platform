import dotenv from "dotenv";
import mongoose from "mongoose";
import { Tenant } from "../models/Tenant.js";
import { Insight } from "../models/Insight.js";
import { UsageLog } from "../models/UsageLog.js";
import { generateWeeklyInsightsLLM } from "../services/ai/weeklyInsights.js";

dotenv.config();

function getWeekRangeISO() {
  const end = new Date();
  const start = new Date(end.getTime() - 7 * 24 * 3600 * 1000);
  const toISO = (d) => d.toISOString().slice(0, 10);
  return { weekStartISO: toISO(start), weekEndISO: toISO(end), start, end };
}

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  const tenants = await Tenant.find().lean();

  const { weekStartISO, weekEndISO, start, end } = getWeekRangeISO();

  for (const tenant of tenants) {
    const tenantId = tenant.tenantId;
    const logs = await UsageLog.find({ tenantId, createdAt: { $gte: start, $lte: end } }).lean();

    const totalEvents = logs.length;
    const apiCalls = logs.filter(l => l.eventType === "API_CALL").length;
    const pageViews = logs.filter(l => l.eventType === "PAGE_VIEW").length;
    const errors = logs.filter(l => l.eventType === "API_CALL" && (l.status ?? 200) >= 400).length;

    const metrics = { totalEvents, apiCalls, pageViews, errors };

    const summaryMarkdown = await generateWeeklyInsightsLLM({
      tenantName: tenant.orgName,
      weekStartISO,
      weekEndISO,
      metrics,
      topRoutes: [],
      topPages: []
    });

    await Insight.findOneAndUpdate(
      { tenantId, weekStartISO },
      { $set: { tenantId, weekStartISO, weekEndISO, metrics, summaryMarkdown } },
      { upsert: true, new: true }
    );

    console.log(`✅ Insights generated for ${tenantId}`);
  }

  await mongoose.disconnect();
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
