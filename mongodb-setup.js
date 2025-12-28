// MongoDB Setup Script for MERN SaaS Multi-tenant Application
// Run this in mongosh after connecting to your MongoDB instance

// Switch to your database (replace 'saas-mt' with your actual database name)
use saas-mt;

// Create indexes for better performance
db.tenants.createIndex({ "tenantId": 1 }, { unique: true });
db.tenants.createIndex({ "orgName": 1 });

db.users.createIndex({ "tenantId": 1, "email": 1 }, { unique: true });
db.users.createIndex({ "tenantId": 1, "role": 1 });
db.users.createIndex({ "email": 1 });

db.usagelogs.createIndex({ "tenantId": 1, "createdAt": -1 });
db.usagelogs.createIndex({ "tenantId": 1, "eventType": 1, "createdAt": -1 });
db.usagelogs.createIndex({ "userId": 1, "createdAt": -1 });
db.usagelogs.createIndex({ "route": 1, "createdAt": -1 });
db.usagelogs.createIndex({ "ip": 1 });

db.insights.createIndex({ "tenantId": 1, "weekStartISO": -1 });
db.insights.createIndex({ "weekStartISO": 1 });

// Create TTL index for automatic cleanup of old usage logs (90 days)
db.usagelogs.createIndex({ "createdAt": 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

// Create capped collection for high-volume logs (optional, uncomment if needed)
// db.createCollection("usagelogs", { capped: true, size: 100000000, max: 100000 });

// Validation rules for data integrity
db.runCommand({
  collMod: "tenants",
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["tenantId", "orgName"],
      properties: {
        tenantId: { bsonType: "string", pattern: "^[a-zA-Z0-9_-]+$", minLength: 2, maxLength: 50 },
        orgName: { bsonType: "string", minLength: 1, maxLength: 100 },
        branding: {
          bsonType: "object",
          properties: {
            primaryColor: { bsonType: "string", pattern: "^#[0-9A-Fa-f]{6}$" },
            secondaryColor: { bsonType: "string", pattern: "^#[0-9A-Fa-f]{6}$" },
            companyName: { bsonType: "string", minLength: 1, maxLength: 50 },
            logoUrl: { bsonType: "string" }
          }
        }
      }
    }
  }
});

db.runCommand({
  collMod: "users",
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["tenantId", "email", "name", "role", "passwordHash"],
      properties: {
        tenantId: { bsonType: "string" },
        email: { bsonType: "string", pattern: "^[^@]+@[^@]+\\.[^@]+$" },
        name: { bsonType: "string", minLength: 1, maxLength: 100 },
        role: { enum: ["admin", "user", "viewer"] },
        passwordHash: { bsonType: "string" }
      }
    }
  }
});

db.runCommand({
  collMod: "usagelogs",
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["tenantId", "eventType"],
      properties: {
        tenantId: { bsonType: "string" },
        userId: { bsonType: "objectId" },
        eventType: { enum: ["API_CALL", "PAGE_VIEW"] },
        route: { bsonType: "string" },
        method: { enum: ["GET", "POST", "PUT", "DELETE", "PATCH"] },
        status: { bsonType: "int", minimum: 100, maximum: 599 },
        latencyMs: { bsonType: "int", minimum: 0 },
        page: { bsonType: "string" },
        durationSec: { bsonType: "int", minimum: 0 },
        ip: { bsonType: "string" },
        meta: { bsonType: "object" },
        createdAt: { bsonType: "date" }
      }
    }
  }
});

db.runCommand({
  collMod: "insights",
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["tenantId", "weekStartISO", "weekEndISO"],
      properties: {
        tenantId: { bsonType: "string" },
        weekStartISO: { bsonType: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
        weekEndISO: { bsonType: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
        summaryMarkdown: { bsonType: "string" },
        metrics: { bsonType: "object" }
      }
    }
  }
});

// Create views for analytics
db.createView("tenant_stats", "usagelogs", [
  {
    $group: {
      _id: "$tenantId",
      totalEvents: { $sum: 1 },
      apiCalls: {
        $sum: { $cond: [{ $eq: ["$eventType", "API_CALL"] }, 1, 0] }
      },
      pageViews: {
        $sum: { $cond: [{ $eq: ["$eventType", "PAGE_VIEW"] }, 1, 0] }
      },
      uniqueUsers: { $addToSet: "$userId" },
      lastActivity: { $max: "$createdAt" }
    }
  },
  {
    $project: {
      tenantId: "$_id",
      totalEvents: 1,
      apiCalls: 1,
      pageViews: 1,
      uniqueUsersCount: { $size: "$uniqueUsers" },
      lastActivity: 1,
      _id: 0
    }
  }
]);

// Print setup completion
print("✅ MongoDB setup completed!");
print("📊 Indexes created for optimal performance");
print("🛡️ Validation rules applied for data integrity");
print("👀 Analytics views created");
print("⏰ TTL index set for automatic log cleanup (90 days)");
print("");
print("Next steps:");
print("1. Run the seed script: npm run seed");
print("2. Start the backend: npm run dev");
print("3. Start the frontend: cd ../frontend && npm run dev");