import React from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { Box, Card, CardContent, Typography, TextField, Button, Stack, Alert, Link } from "@mui/material";
import { useAuth } from "../state/AuthContext.jsx";
import { useTenant } from "../state/TenantContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const { tenantId, tenant } = useTenant();
  const nav = useNavigate();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [err, setErr] = React.useState("");

  async function submit() {
    setErr("");
    try {
      await login(email, password);
      nav("/app");
    } catch (e) {
      setErr(e?.response?.data?.error || "Login failed");
    }
  }

  return (
    <Box sx={{ 
      minHeight: "100vh", 
      display: "grid", 
      placeItems: "center", 
      px: 2, 
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      position: "relative",
      "&::before": {
        content: '""',
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.1)",
        zIndex: 1
      }
    }}>
      <Box sx={{ position: "relative", zIndex: 2 }}>
        <Card elevation={10} sx={{ 
          width: "min(520px, 100%)", 
          borderRadius: 4,
          background: "rgba(255,255,255,0.95)",
          backdropFilter: "blur(10px)"
        }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" sx={{ fontWeight: 950, textAlign: "center", mb: 1 }}>Welcome Back</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, textAlign: "center" }}>
              Tenant: <b>{tenant?.orgName || tenantId}</b>
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ textAlign: "center", display: "block", mt: 1 }}>
              Demo: admin@saas.com / Admin@123
            </Typography>

            <Stack spacing={3} sx={{ mt: 4 }}>
              <TextField 
                label="Email" 
                value={email} 
                onChange={(e)=>setEmail(e.target.value)}
                fullWidth
                variant="outlined"
              />
              <TextField 
                label="Password" 
                type="password" 
                value={password} 
                onChange={(e)=>setPassword(e.target.value)}
                fullWidth
                variant="outlined"
              />
              {err ? <Alert severity="error">{err}</Alert> : null}
              <Button 
                variant="contained" 
                onClick={submit} 
                disabled={!email || !password}
                fullWidth
                size="large"
              >
                Sign In
              </Button>
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center" }}>
                No account?{" "}
                <Link component={RouterLink} to="/register" sx={{ fontWeight: 600 }}>Register</Link>
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ textAlign: "center", display: "block" }}>
                Seeded admins: <b>admin@acme.com</b> / <b>Admin@123</b> and <b>admin@globex.com</b> / <b>Admin@123</b>
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
