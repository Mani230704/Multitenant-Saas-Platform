import React from "react";
import { useNavigate } from "react-router-dom";
import { Box, Card, CardContent, Typography, Button, TextField, Stack, Alert, Chip, Avatar } from "@mui/material";
import BusinessIcon from "@mui/icons-material/Business";
import { useTenant } from "../state/TenantContext.jsx";

const presets = [
  { tenantId: "acme", name: "Acme Analytics", color: "#7c3aed", description: "Advanced analytics platform" },
  { tenantId: "globex", name: "Globex Cloud", color: "#0ea5e9", description: "Cloud infrastructure solutions" },
  { tenantId: "techcorp", name: "TechCorp Solutions", color: "#10b981", description: "Enterprise software solutions" },
  { tenantId: "innovate", name: "Innovate Labs", color: "#f59e0b", description: "Innovation & research platform" }
];

export default function TenantSelect() {
  const { tenantId, setTenantId, reloadTenant } = useTenant();
  const [value, setValue] = React.useState(tenantId || "");
  const [error, setError] = React.useState("");
  const nav = useNavigate();

  async function choose(id) {
    setError("");
    setTenantId(id);
    try {
      await reloadTenant();
      nav("/login");
    } catch (e) {
      setError("Tenant not found. Run backend seed or check MongoDB.");
    }
  }

  return (
    <Box sx={{
      minHeight: "100vh",
      display: "grid",
      placeItems: "center",
      px: 2,
      background: "radial-gradient(1000px circle at 10% 10%, rgba(124,58,237,0.18), transparent 45%), radial-gradient(900px circle at 90% 20%, rgba(14,165,233,0.18), transparent 40%), radial-gradient(800px circle at 50% 80%, rgba(16,185,129,0.15), transparent 50%), #f6f7fb",
      position: "relative",
      "&::before": {
        content: '""',
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "linear-gradient(45deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)",
        pointerEvents: "none"
      }
    }}>
      <Box sx={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 1200 }}>
        <Box sx={{ textAlign: "center", mb: 4 }}>
          <Typography variant="h2" sx={{ 
            fontWeight: 950, 
            letterSpacing: -2,
            background: "linear-gradient(135deg, #1e293b 0%, #475569 100%)",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            mb: 2
          }}>
            Secure Multi‑Tenant SaaS
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: "auto", lineHeight: 1.6 }}>
            Choose your organization to access isolated data, custom branding, and AI-powered analytics.
            Each tenant operates independently with full security and privacy.
          </Typography>
        </Box>

        <Box sx={{ 
          display: "grid", 
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: "1fr 1fr 1fr 1fr" }, 
          gap: 3, 
          mb: 4 
        }}>
          {presets.map(p => (
            <Card 
              key={p.tenantId} 
              elevation={0} 
              sx={{ 
                border: "1px solid rgba(255,255,255,0.2)",
                background: "rgba(255,255,255,0.9)",
                backdropFilter: "blur(10px)",
                transition: "all 0.3s ease",
                cursor: "pointer",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
                  borderColor: p.color
                }
              }}
              onClick={() => choose(p.tenantId)}
            >
              <CardContent sx={{ p: 3, textAlign: "center" }}>
                <Avatar sx={{ 
                  width: 56, 
                  height: 56, 
                  bgcolor: p.color, 
                  mx: "auto", 
                  mb: 2,
                  boxShadow: "0 8px 16px rgba(0,0,0,0.15)"
                }}>
                  <BusinessIcon sx={{ fontSize: 28 }} />
                </Avatar>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>{p.name}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: 40 }}>
                  {p.description}
                </Typography>
                <Chip 
                  label={`ID: ${p.tenantId}`} 
                  size="small" 
                  sx={{ 
                    bgcolor: `${p.color}20`, 
                    color: p.color,
                    fontWeight: 600
                  }} 
                />
                <Button 
                  variant="contained" 
                  fullWidth 
                  sx={{ 
                    mt: 2,
                    background: `linear-gradient(135deg, ${p.color} 0%, ${p.color}dd 100%)`,
                    "&:hover": {
                      background: `linear-gradient(135deg, ${p.color}cc 0%, ${p.color}aa 100%)`
                    }
                  }}
                  onClick={(e) => { e.stopPropagation(); choose(p.tenantId); }}
                >
                  Select Tenant
                </Button>
              </CardContent>
            </Card>
          ))}
        </Box>

        <Card elevation={0} sx={{ 
          border: "1px solid rgba(255,255,255,0.2)",
          background: "rgba(255,255,255,0.9)",
          backdropFilter: "blur(10px)",
          maxWidth: 500,
          mx: "auto"
        }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, textAlign: "center", mb: 2 }}>
              Custom Tenant Access
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center", mb: 3 }}>
              Enter a specific tenant ID to access other organizations
            </Typography>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField 
                value={value} 
                onChange={(e) => setValue(e.target.value.trim())} 
                placeholder="e.g., acme, globex, techcorp" 
                fullWidth
                variant="outlined"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    background: "rgba(255,255,255,0.8)"
                  }
                }}
              />
              <Button 
                variant="contained" 
                onClick={() => choose(value)} 
                disabled={!value}
                sx={{ 
                  minWidth: 120,
                  background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)"
                }}
              >
                Access
              </Button>
            </Stack>
          </CardContent>
        </Card>

        {error ? (
          <Alert 
            severity="error" 
            sx={{ 
              mt: 3, 
              maxWidth: 500, 
              mx: "auto",
              borderRadius: 2
            }}
          >
            {error}
          </Alert>
        ) : null}

        <Box sx={{ textAlign: "center", mt: 4, p: 2, bgcolor: "rgba(255,255,255,0.1)", borderRadius: 2, backdropFilter: "blur(10px)" }}>
          <Typography variant="body2" color="text.secondary">
            <strong>Demo Credentials:</strong> admin@saas.com / Admin@123
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
            Same credentials work for all tenants
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
