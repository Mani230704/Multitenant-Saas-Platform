import React from "react";
import { Box, Typography, Card, CardContent, Button, Stack, Chip, Divider, Avatar, List, ListItem, ListItemAvatar, ListItemText, Badge } from "@mui/material";
import TimelineIcon from "@mui/icons-material/Timeline";
import ApiIcon from "@mui/icons-material/Api";
import RefreshIcon from "@mui/icons-material/Refresh";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { useTenant } from "../state/TenantContext.jsx";

export default function Usage() {
  const { api } = useTenant();
  const [items, setItems] = React.useState([]);
  const [loading, setLoading] = React.useState(false);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/api/usage/recent");
      setItems(data.items || []);
    } catch (error) {
      console.error("Failed to load usage data:", error);
    } finally {
      setLoading(false);
    }
  }

  async function emitDemo() {
    setLoading(true);
    try {
      await api.post("/api/usage", { eventType: "PAGE_VIEW", page: "/app/usage", durationSec: Math.floor(5 + Math.random()*60) });
      await api.post("/api/usage", { eventType: "API_CALL", route: "/api/usage/recent", method: "GET", status: 200, latencyMs: Math.floor(10 + Math.random()*120) });
      await load();
    } catch (error) {
      console.error("Failed to emit demo events:", error);
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => { load().catch(()=>{}); }, []);

  const getEventIcon = (eventType) => {
    return eventType === "API_CALL" ? <ApiIcon /> : <TimelineIcon />;
  };

  const getEventColor = (eventType) => {
    return eventType === "API_CALL" ? "primary" : "secondary";
  };

  const getStatusColor = (status) => {
    if (status >= 200 && status < 300) return "success";
    if (status >= 400 && status < 500) return "warning";
    if (status >= 500) return "error";
    return "default";
  };

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
        <Avatar sx={{ bgcolor: "primary.main" }}>
          <TimelineIcon />
        </Avatar>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 950, letterSpacing: -0.5 }}>Usage Analytics</Typography>
          <Typography variant="body2" color="text.secondary">
            Real-time event tracking with <b>Mongoose discriminators</b> for API calls and page views
          </Typography>
        </Box>
      </Box>

      <Stack direction="row" spacing={2} sx={{ mt: 3, mb: 3 }}>
        <Button 
          variant="contained" 
          onClick={emitDemo} 
          disabled={loading}
          startIcon={<PlayArrowIcon />}
          sx={{ 
            background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
            "&:hover": {
              background: "linear-gradient(135deg, #059669 0%, #047857 100%)"
            }
          }}
        >
          {loading ? "Emitting..." : "Emit Demo Events"}
        </Button>
        <Button 
          variant="outlined" 
          onClick={load} 
          disabled={loading}
          startIcon={<RefreshIcon />}
        >
          {loading ? "Loading..." : "Refresh Data"}
        </Button>
      </Stack>

      <Card elevation={0} sx={{ borderRadius: 3, overflow: "hidden" }}>
        <CardContent sx={{ p: 0 }}>
          {items.length === 0 ? (
            <Box sx={{ 
              textAlign: "center", 
              py: 8, 
              px: 3,
              background: "linear-gradient(135deg, rgba(0,0,0,0.02) 0%, rgba(0,0,0,0.01) 100%)"
            }}>
              <TimelineIcon sx={{ fontSize: 64, color: "text.secondary", mb: 2, opacity: 0.5 }} />
              <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                No Events Recorded
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Click "Emit Demo Events" to generate sample usage data and see the analytics in action.
              </Typography>
            </Box>
          ) : (
            <List sx={{ py: 0 }}>
              {items.map((it, idx) => (
                <React.Fragment key={it._id}>
                  <ListItem sx={{ py: 2, px: 3 }}>
                    <ListItemAvatar>
                      <Badge 
                        color={getStatusColor(it.status)} 
                        variant={it.status ? "dot" : "standard"}
                        overlap="circular"
                      >
                        <Avatar sx={{ bgcolor: `${getEventColor(it.eventType)}.main` }}>
                          {getEventIcon(it.eventType)}
                        </Avatar>
                      </Badge>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                          <Typography sx={{ fontWeight: 700, fontSize: 16 }}>
                            {it.route || it.page || "Unknown"}
                          </Typography>
                          <Chip 
                            label={it.eventType} 
                            size="small" 
                            color={getEventColor(it.eventType)}
                            sx={{ fontWeight: 600 }}
                          />
                        </Box>
                      }
                      secondary={
                        <Box sx={{ mt: 1 }}>
                          {it.eventType === "API_CALL" ? (
                            <Stack direction="row" spacing={2} alignItems="center">
                              <Typography variant="body2" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                <span style={{ fontWeight: 600 }}>Method:</span> {it.method}
                              </Typography>
                              <Chip 
                                label={`Status: ${it.status}`} 
                                size="small" 
                                color={getStatusColor(it.status)}
                                variant="outlined"
                              />
                              <Typography variant="body2" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                <span style={{ fontWeight: 600 }}>Latency:</span> {it.latencyMs}ms
                              </Typography>
                            </Stack>
                          ) : (
                            <Typography variant="body2" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                              <span style={{ fontWeight: 600 }}>Duration:</span> {it.durationSec}s
                            </Typography>
                          )}
                          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
                            {new Date(it.createdAt).toLocaleString()} • IP: {it.ip}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItem>
                  {idx !== items.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          )}
        </CardContent>
      </Card>

      {items.length > 0 && (
        <Box sx={{ mt: 3, p: 2, bgcolor: "background.paper", borderRadius: 2, border: "1px solid", borderColor: "divider" }}>
          <Typography variant="body2" color="text.secondary">
            <strong>Summary:</strong> {items.length} events • 
            {items.filter(i => i.eventType === "API_CALL").length} API calls • 
            {items.filter(i => i.eventType === "PAGE_VIEW").length} page views • 
            Avg latency: {Math.round(items.filter(i => i.latencyMs).reduce((sum, i) => sum + i.latencyMs, 0) / items.filter(i => i.latencyMs).length) || 0}ms
          </Typography>
        </Box>
      )}
    </Box>
  );
}
