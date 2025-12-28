import React from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { Box, Card, CardContent, Typography, TextField, Button, Stack, Alert, Link, MenuItem, Avatar } from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import BusinessIcon from "@mui/icons-material/Business";
import { useAuth } from "../state/AuthContext.jsx";
import { useTenant } from "../state/TenantContext.jsx";

export default function Register() {
  const { register } = useAuth();
  const { tenantId, tenant } = useTenant();
  const nav = useNavigate();

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState("user");
  const [err, setErr] = React.useState("");

  async function submit() {
    setErr("");
    try {
      await register({ name, email, password, role });
      nav("/app");
    } catch (e) {
      setErr(e?.response?.data?.error || "Registration failed");
    }
  }

  return (
    <Box sx={{ 
      minHeight: "100vh", 
      display: "grid", 
      placeItems: "center", 
      px: 2, 
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)",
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
          width: "min(560px, 100%)", 
          borderRadius: 4,
          background: "rgba(255,255,255,0.95)",
          backdropFilter: "blur(10px)"
        }}>
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ textAlign: "center", mb: 3 }}>
              <Avatar sx={{ 
                width: 64, 
                height: 64, 
                bgcolor: "primary.main", 
                mx: "auto", 
                mb: 2,
                boxShadow: "0 8px 24px rgba(0,0,0,0.15)"
              }}>
                <PersonAddIcon sx={{ fontSize: 32 }} />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 950, mb: 1 }}>Create Account</Typography>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mb: 2 }}>
                <BusinessIcon sx={{ color: "text.secondary", fontSize: 18 }} />
                <Typography variant="body1" color="text.secondary">
                  Tenant: <b>{tenant?.orgName || tenantId}</b>
                </Typography>
              </Box>
            </Box>

            <Stack spacing={3}>
              <TextField 
                label="Full Name" 
                value={name} 
                onChange={(e)=>setName(e.target.value)}
                fullWidth
                variant="outlined"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    background: "rgba(255,255,255,0.8)"
                  }
                }}
              />
              <TextField 
                label="Email Address" 
                type="email"
                value={email} 
                onChange={(e)=>setEmail(e.target.value)}
                fullWidth
                variant="outlined"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    background: "rgba(255,255,255,0.8)"
                  }
                }}
              />
              <TextField 
                label="Password" 
                type="password" 
                value={password} 
                onChange={(e)=>setPassword(e.target.value)}
                fullWidth
                variant="outlined"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    background: "rgba(255,255,255,0.8)"
                  }
                }}
              />
              <TextField 
                select 
                label="Role" 
                value={role} 
                onChange={(e)=>setRole(e.target.value)}
                fullWidth
                variant="outlined"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    background: "rgba(255,255,255,0.8)"
                  }
                }}
              >
                <MenuItem value="user">User - View analytics and insights</MenuItem>
                <MenuItem value="admin">Admin - Full access including branding and AI generation</MenuItem>
              </TextField>

              {err ? (
                <Alert severity="error" sx={{ borderRadius: 2 }}>
                  {err}
                </Alert>
              ) : null}

              <Button 
                variant="contained" 
                onClick={submit} 
                disabled={!name || !email || !password}
                fullWidth
                size="large"
                sx={{ 
                  mt: 2,
                  py: 1.5,
                  fontSize: 16,
                  fontWeight: 600
                }}
              >
                Create Account
              </Button>

              <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center" }}>
                Already have an account?{" "}
                <Link 
                  component={RouterLink} 
                  to="/login" 
                  sx={{ 
                    fontWeight: 600,
                    textDecoration: "none",
                    "&:hover": { textDecoration: "underline" }
                  }}
                >
                  Sign in here
                </Link>
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
