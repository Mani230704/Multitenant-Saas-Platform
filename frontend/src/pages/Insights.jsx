import React from "react";
import { Box, Typography, Card, CardContent, Button, Stack, Alert, Chip } from "@mui/material";
import { useTenant } from "../state/TenantContext.jsx";
import { useAuth } from "../state/AuthContext.jsx";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import RefreshIcon from "@mui/icons-material/Refresh";

export default function Insights() {
  const { api } = useTenant();
  const { isAdmin } = useAuth();
  const [insight, setInsight] = React.useState(null);
  const [err, setErr] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function load() {
    const { data } = await api.get("/api/insights/latest");
    setInsight(data.insight);
  }

  async function generate() {
    setErr("");
    setLoading(true);
    try {
      const { data } = await api.post("/api/insights/generate-weekly");
      setInsight(data.insight);
    } catch (e) {
      setErr(e?.response?.data?.error || "Generate failed (set OPENAI_API_KEY or ANTHROPIC_API_KEY in backend .env)");
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => { load().catch(()=>{}); }, []);

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
        <AutoAwesomeIcon sx={{ color: "secondary.main", fontSize: 32 }} />
        <Typography variant="h4" sx={{ fontWeight: 950, letterSpacing: -0.5 }}>AI Weekly Insights</Typography>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
        Powered by <Chip label="OpenAI" size="small" color="primary" sx={{ mr: 1 }} /> or <Chip label="Claude" size="small" color="secondary" /> for intelligent analysis of your tenant's usage data.
      </Typography>

      <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
        <Button variant="outlined" onClick={load} startIcon={<RefreshIcon />}>Reload Latest</Button>
        <Button 
          variant="contained" 
          onClick={generate} 
          disabled={!isAdmin || loading}
          startIcon={<AutoAwesomeIcon />}
          sx={{ background: "linear-gradient(135deg, #10b981 0%, #059669 100%)" }}
        >
          {loading ? "Generating..." : "Generate New Insights (Admin)"}
        </Button>
      </Stack>

      {err ? <Alert severity="error" sx={{ mb: 3 }}>{err}</Alert> : null}

      <Card elevation={0} sx={{ borderRadius: 3, p: 1 }}>
        <CardContent sx={{ p: 3 }}>
          {!insight ? (
            <Box sx={{ textAlign: "center", py: 4 }}>
              <AutoAwesomeIcon sx={{ fontSize: 64, color: "text.secondary", mb: 2 }} />
              <Typography color="text.secondary">No insights generated yet. Admins can create weekly reports from usage logs.</Typography>
            </Box>
          ) : (
            <>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Typography sx={{ fontWeight: 900, fontSize: 18 }}>
                  Week: {insight.weekStartISO} → {insight.weekEndISO}
                </Typography>
                <Chip label="AI Generated" color="secondary" size="small" />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
                Metrics: {JSON.stringify(insight.metrics)}
              </Typography>
              <Box sx={{ 
                whiteSpace: "pre-wrap", 
                fontFamily: "ui-sans-serif, system-ui", 
                lineHeight: 1.6,
                fontSize: 15,
                p: 2,
                borderRadius: 2,
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider"
              }}>
                {insight.summaryMarkdown}
              </Box>
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
