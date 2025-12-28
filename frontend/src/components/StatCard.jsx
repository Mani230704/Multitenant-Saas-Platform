import React from "react";
import { Card, CardContent, Typography, Box } from "@mui/material";

export default function StatCard({ label, value, hint, icon }) {
  return (
    <Card elevation={0} sx={{ 
      borderRadius: 3,
      background: "linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)",
      backdropFilter: "blur(10px)",
      border: "1px solid rgba(255,255,255,0.2)"
    }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
          {icon && <Box sx={{ mr: 1, color: "primary.main" }}>{icon}</Box>}
          <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 900, fontSize: 11 }}>
            {label}
          </Typography>
        </Box>
        <Typography variant="h4" sx={{ fontWeight: 900, mt: 0.5, color: "primary.main" }}>
          {value}
        </Typography>
        {hint ? (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {hint}
          </Typography>
        ) : null}
      </CardContent>
    </Card>
  );
}
