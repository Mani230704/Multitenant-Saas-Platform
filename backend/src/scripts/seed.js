import dotenv from "dotenv";
import mongoose from "mongoose";
import { Tenant } from "../models/Tenant.js";
import { User } from "../models/User.js";
import { ApiCallLog, PageViewLog } from "../models/UsageLog.js";
import { Insight } from "../models/Insight.js";
import { hashPassword } from "../utils/password.js";

console.log("🚀 Starting seed script...");
dotenv.config();

async function run() {
  console.log("🔄 Connecting to MongoDB...");
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("✅ Connected to MongoDB");

  // Seed tenants
  console.log("🔄 Seeding tenants...");
  const tenants = [
    { tenantId: "acme", orgName: "Acme Analytics", branding: { primaryColor: "#7c3aed", companyName: "Acme", logoUrl: "https://via.placeholder.com/100x40/7c3aed/white?text=Acme" } },
    { tenantId: "globex", orgName: "Globex Cloud", branding: { primaryColor: "#0ea5e9", companyName: "Globex", logoUrl: "https://via.placeholder.com/100x40/0ea5e9/white?text=Globex" } },
    { tenantId: "techcorp", orgName: "TechCorp Solutions", branding: { primaryColor: "#10b981", companyName: "TechCorp", logoUrl: "https://via.placeholder.com/100x40/10b981/white?text=TechCorp" } },
    { tenantId: "innovate", orgName: "Innovate Labs", branding: { primaryColor: "#f59e0b", companyName: "Innovate", logoUrl: "https://via.placeholder.com/100x40/f59e0b/white?text=Innovate" } }
  ];

  for (const t of tenants) {
    await Tenant.findOneAndUpdate({ tenantId: t.tenantId }, { $set: t }, { upsert: true, new: true });
  }
  console.log("✅ Tenants seeded");

  // Seed users
  const adminPassHash = await hashPassword("Admin@123");
  const userPassHash = await hashPassword("User@123");

  const users = [
    { tenantId: "acme", email: "admin@saas.com", name: "Acme Admin", role: "admin" },
    { tenantId: "acme", email: "user@saas.com", name: "Acme User", role: "user" },
    { tenantId: "globex", email: "admin@saas.com", name: "Globex Admin", role: "admin" },
    { tenantId: "globex", email: "user@saas.com", name: "Globex User", role: "user" },
    { tenantId: "techcorp", email: "admin@saas.com", name: "TechCorp Admin", role: "admin" },
    { tenantId: "innovate", email: "admin@saas.com", name: "Innovate Admin", role: "admin" }
  ];

  const createdUsers = [];
  for (const u of users) {
    const user = await User.findOneAndUpdate(
      { tenantId: u.tenantId, email: u.email },
      { $setOnInsert: { ...u, passwordHash: adminPassHash } },
      { upsert: true, new: true }
    );
    createdUsers.push(user);
  }

  // Seed usage logs
  const usageLogs = [];
  const now = new Date();
  const tenantIds = ["acme", "globex", "techcorp", "innovate"];

  for (let i = 0; i < 1000; i++) {
    const tenantId = tenantIds[Math.floor(Math.random() * tenantIds.length)];
    const user = createdUsers.find(u => u.tenantId === tenantId);
    const daysAgo = Math.floor(Math.random() * 30);
    const timestamp = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

    if (Math.random() > 0.3) {
      // API Call
      usageLogs.push({
        tenantId,
        userId: user?._id,
        eventType: "API_CALL",
        route: ["/api/usage", "/api/insights", "/api/tenant", "/api/auth"][Math.floor(Math.random() * 4)],
        method: ["GET", "POST", "PUT", "DELETE"][Math.floor(Math.random() * 4)],
        status: Math.random() > 0.1 ? 200 : 400 + Math.floor(Math.random() * 3) * 100,
        latencyMs: Math.floor(Math.random() * 500) + 50,
        ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
        meta: { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
        createdAt: timestamp
      });
    } else {
      // Page View
      usageLogs.push({
        tenantId,
        userId: user?._id,
        eventType: "PAGE_VIEW",
        page: ["/app", "/app/usage", "/app/insights", "/app/admin/branding"][Math.floor(Math.random() * 4)],
        durationSec: Math.floor(Math.random() * 300) + 10,
        ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
        meta: { referrer: "https://app.example.com" },
        createdAt: timestamp
      });
    }
  }

  // Insert usage logs in batches
  for (let i = 0; i < usageLogs.length; i += 100) {
    const batch = usageLogs.slice(i, i + 100);
    await mongoose.model("UsageLog").insertMany(batch);
  }

  // Seed insights
  const insights = [];
  const weekStarts = [];
  for (let i = 0; i < 8; i++) {
    const date = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
    const monday = new Date(date.setDate(date.getDate() - date.getDay() + 1));
    weekStarts.push(monday.toISOString().split('T')[0]);
  }

  for (const tenantId of tenantIds) {
    for (const weekStart of weekStarts) {
      const weekEnd = new Date(new Date(weekStart).getTime() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      // Calculate metrics from usage logs
      const weekLogs = await mongoose.model("UsageLog").find({
        tenantId,
        createdAt: {
          $gte: new Date(weekStart),
          $lt: new Date(new Date(weekEnd).getTime() + 24 * 60 * 60 * 1000)
        }
      });

      const apiCalls = weekLogs.filter(log => log.eventType === "API_CALL");
      const pageViews = weekLogs.filter(log => log.eventType === "PAGE_VIEW");
      const errors = apiCalls.filter(call => call.status >= 400);
      const avgLatency = apiCalls.length > 0 ? apiCalls.reduce((sum, call) => sum + call.latencyMs, 0) / apiCalls.length : 0;

      const metrics = {
        totalEvents: weekLogs.length,
        apiCalls: apiCalls.length,
        pageViews: pageViews.length,
        uniqueUsers: new Set(weekLogs.map(log => log.userId?.toString()).filter(Boolean)).size,
        errorRate: apiCalls.length > 0 ? (errors.length / apiCalls.length) * 100 : 0,
        avgLatency: Math.round(avgLatency),
        topRoutes: Object.entries(
          apiCalls.reduce((acc, call) => {
            acc[call.route] = (acc[call.route] || 0) + 1;
            return acc;
          }, {})
        ).sort((a, b) => b[1] - a[1]).slice(0, 3)
      };

      const summaryMarkdown = `# Weekly Insights for ${tenantId.toUpperCase()}

## Key Metrics
- **Total Events**: ${metrics.totalEvents}
- **API Calls**: ${metrics.apiCalls}
- **Page Views**: ${metrics.pageViews}
- **Unique Users**: ${metrics.uniqueUsers}
- **Error Rate**: ${metrics.errorRate.toFixed(1)}%
- **Average Latency**: ${metrics.avgLatency}ms

## Top Routes
${metrics.topRoutes.map(([route, count]) => `- ${route}: ${count} calls`).join('\n')}

## Analysis
${metrics.totalEvents > 50 ? "High activity week with good user engagement." : "Moderate activity this week."}
${metrics.errorRate > 5 ? "⚠️ High error rate detected - investigate API issues." : "✅ Low error rate maintained."}
${metrics.avgLatency > 200 ? "⚠️ High latency observed - consider optimization." : "✅ Good performance metrics."}

## Recommendations
- Monitor error rates and optimize slow endpoints
- Focus on high-traffic routes for improvements
- Consider user engagement strategies for increased activity`;

      insights.push({
        tenantId,
        weekStartISO: weekStart,
        weekEndISO: weekEnd,
        summaryMarkdown,
        metrics
      });
    }
  }

  for (const insight of insights) {
    await Insight.findOneAndUpdate(
      { tenantId: insight.tenantId, weekStartISO: insight.weekStartISO },
      { $set: insight },
      { upsert: true, new: true }
    );
  }

  console.log("✅ Seeded tenants, users, usage logs, and insights.");
  await mongoose.disconnect();
}

run().catch(console.error);
