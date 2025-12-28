import React from "react";
import { Outlet, Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import {
  AppBar, Toolbar, Typography, Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  Avatar, Chip, IconButton, Divider, Tooltip, Container
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import TimelineIcon from "@mui/icons-material/Timeline";
import InsightsIcon from "@mui/icons-material/Insights";
import BrushIcon from "@mui/icons-material/Brush";
import LogoutIcon from "@mui/icons-material/Logout";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";

import { useAuth } from "../state/AuthContext.jsx";
import { useTenant } from "../state/TenantContext.jsx";
import { useTheme } from "../state/AppProviders.jsx";

const drawerW = 260;

export default function Shell() {
  const { user, logout, isAdmin } = useAuth();
  const { tenant, branding, setTenantId } = useTenant();
  const { mode, toggleMode } = useTheme();
  const nav = useNavigate();
  const loc = useLocation();

  const items = [
    { label: "Dashboard", icon: <DashboardIcon />, to: "/app" },
    { label: "Usage", icon: <TimelineIcon />, to: "/app/usage" },
    { label: "Insights", icon: <InsightsIcon />, to: "/app/insights" },
  ];

  if (isAdmin) items.push({ label: "Branding (Admin)", icon: <BrushIcon />, to: "/app/admin/branding" });

  const topBar = (
    <AppBar elevation={0} position="fixed" sx={{ bgcolor: "background.paper", color: "text.primary", borderBottom: "1px solid #e6e8f0" }}>
      <Toolbar sx={{ ml: { sm: `${drawerW}px` } }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flex: 1 }}>
          {branding?.logoUrl ? (
            <Avatar src={branding.logoUrl} variant="rounded" sx={{ width: 34, height: 34 }} />
          ) : (
            <Avatar variant="rounded" sx={{ width: 34, height: 34 }}>{(branding?.companyName || tenant?.orgName || "T").slice(0,1)}</Avatar>
          )}
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.1 }}>
              {branding?.companyName || tenant?.orgName || "Tenant"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {tenant?.tenantId} • {user?.role}
            </Typography>
          </Box>
        </Box>

        <Chip label={user?.email} size="small" sx={{ mr: 1 }} />
        <Tooltip title="Toggle theme">
          <IconButton onClick={toggleMode} sx={{ mr: 1 }}>
            {mode === "dark" ? <Brightness7Icon /> : <Brightness4Icon />}
          </IconButton>
        </Tooltip>
        <Tooltip title="Logout">
          <IconButton onClick={() => { logout(); nav("/login"); }}>
            <LogoutIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Switch tenant">
          <IconButton onClick={() => { logout(); setTenantId(""); nav("/"); }}>
            <Typography sx={{ fontWeight: 900, fontSize: 12 }}>Switch</Typography>
          </IconButton>
        </Tooltip>
      </Toolbar>
    </AppBar>
  );

  return (
    <Box sx={{ display: "flex" }}>
      {topBar}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerW,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: { width: drawerW, boxSizing: "border-box", borderRight: "1px solid #e6e8f0" }
        }}
      >
        <Toolbar />
        <Box sx={{ p: 2 }}>
          <Typography variant="overline" sx={{ color: "text.secondary", fontWeight: 800 }}>
            Navigation
          </Typography>
        </Box>
        <List sx={{ px: 1 }}>
          {items.map((it) => (
            <ListItemButton
              key={it.to}
              component={RouterLink}
              to={it.to}
              selected={loc.pathname === it.to}
              sx={{ borderRadius: 2, mx: 1, mb: 0.5 }}
            >
              <ListItemIcon sx={{ minWidth: 38 }}>{it.icon}</ListItemIcon>
              <ListItemText primary={it.label} primaryTypographyProps={{ fontWeight: 750 }} />
            </ListItemButton>
          ))}
        </List>
        <Box sx={{ flex: 1 }} />
        <Divider />
        <Box sx={{ p: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Secure MT SaaS • Passport JWT • OpenAI/Claude
          </Typography>
        </Box>
      </Drawer>

      <Box component="main" sx={{ flex: 1, minHeight: "100vh", bgcolor: "background.default" }}>
        <Toolbar />
        <Container maxWidth="lg" sx={{ py: 3 }}>
          <Outlet />
        </Container>
      </Box>
    </Box>
  );
}
