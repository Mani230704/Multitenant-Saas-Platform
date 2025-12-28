import React from "react";
import { Grid, Typography, Card, CardContent, Box, Button, Avatar } from "@mui/material";
import StatCard from "../components/StatCard.jsx";
import { useTenant } from "../state/TenantContext.jsx";
import { useAuth } from "../state/AuthContext.jsx";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import SecurityIcon from "@mui/icons-material/Security";
import InsightsIcon from "@mui/icons-material/Insights";
import PeopleIcon from "@mui/icons-material/People";

function fakeTrend() {
  // simple UI-only trend, real data would be aggregated server-side
  const out = [];
  for (let i = 6; i >= 0; i--) {
    out.push({ day: `${i}d`, events: Math.floor(30 + Math.random()*70) });
  }
  return out;
}

export default function Dashboard() {
  const { api } = useTenant();
  const { isAdmin } = useAuth();
  const [stats, setStats] = React.useState({ total: 0, recent: 0, users: 0, insights: 0 });
  const [trend] = React.useState(fakeTrend());
  const [pieData] = React.useState([
    { name: "Active", value: 65, color: "#10b981" },
    { name: "Inactive", value: 35, color: "#f59e0b" }
  ]);

  async function refresh() {
    const { data } = await api.get("/api/usage/recent");
    setStats({ 
      total: data.items.length, 
      recent: data.items.filter(x => x).length,
      users: Math.floor(Math.random() * 100) + 50, // Mock
      insights: isAdmin ? 1 : 0
    });
  }

  React.useEffect(() => { refresh().catch(()=>{}); }, []);

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 950, letterSpacing: -0.5 }}>Dashboard</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        Multi-tenant security: every query is scoped by <b>tenantId</b> and JWT tenant claim.
      </Typography>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={3}><StatCard label="Recent events" value={stats.total} hint="Last 50 events (tenant-scoped)" icon={<TrendingUpIcon />} /></Grid>
        <Grid item xs={12} md={3}><StatCard label="Active Users" value={stats.users} hint="Current active users" icon={<PeopleIcon />} /></Grid>
        <Grid item xs={12} md={3}><StatCard label="Security" value="JWT + Passport" hint="Role-based access per tenant" icon={<SecurityIcon />} /></Grid>
        <Grid item xs={12} md={3}><StatCard label="AI Insights" value={isAdmin ? "Enabled" : "View only"} hint="Admins can generate weekly reports" icon={<InsightsIcon />} /></Grid>

        <Grid item xs={12} md={6}>
          <Card elevation={0} sx={{ borderRadius: 3, p: 2 }}>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 900 }}>Engagement Trend</Typography>
                  <Typography variant="body2" color="text.secondary">7-day activity overview</Typography>
                </Box>
                <Button variant="outlined" onClick={refresh} size="small">Refresh</Button>
              </Box>
              <Box sx={{ height: 250 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trend}>
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="events" stroke="#2563eb" strokeWidth={3} dot={{ fill: "#2563eb" }} />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card elevation={0} sx={{ borderRadius: 3, p: 2 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 900, mb: 2 }}>User Activity</Typography>
              <Box sx={{ height: 250, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "center", gap: 3, mt: 1 }}>
                {pieData.map((item) => (
                  <Box key={item.name} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Avatar sx={{ width: 12, height: 12, bgcolor: item.color }} />
                    <Typography variant="body2">{item.name}: {item.value}%</Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
