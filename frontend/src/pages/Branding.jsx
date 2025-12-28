import React from "react";
import { Box, Typography, Card, CardContent, Stack, TextField, Button, Alert, Avatar } from "@mui/material";
import { useTenant } from "../state/TenantContext.jsx";
import { useAuth } from "../state/AuthContext.jsx";

export default function Branding() {
  const { api, tenantId, branding, setBranding, reloadTenant } = useTenant();
  const { isAdmin } = useAuth();

  const [companyName, setCompanyName] = React.useState(branding?.companyName || "");
  const [primaryColor, setPrimaryColor] = React.useState(branding?.primaryColor || "#6d28d9");
  const [err, setErr] = React.useState("");
  const [ok, setOk] = React.useState("");

  React.useEffect(() => {
    setCompanyName(branding?.companyName || "");
    setPrimaryColor(branding?.primaryColor || "#6d28d9");
  }, [branding?.companyName, branding?.primaryColor]);

  async function save() {
    setErr(""); setOk("");
    try {
      const { data } = await api.put("/api/tenant/branding", { companyName, primaryColor, logoUrl: branding?.logoUrl || "" });
      setBranding(data.branding);
      setOk("Branding saved. Theme updated.");
      await reloadTenant();
    } catch (e) {
      setErr(e?.response?.data?.error || "Save failed");
    }
  }

  async function uploadLogo(file) {
    setErr(""); setOk("");
    try {
      const form = new FormData();
      form.append("logo", file);
      const { data } = await api.post("/api/upload/logo", form, { headers: { "Content-Type": "multipart/form-data" } });
      setBranding(prev => ({ ...(prev || {}), logoUrl: data.logoUrl }));
      setOk(`Logo uploaded (${data.storage}).`);
      await reloadTenant();
    } catch (e) {
      setErr(e?.response?.data?.error || "Upload failed (configure S3 or use local fallback)");
    }
  }

  if (!isAdmin) {
    return <Alert severity="warning">Only tenant admins can edit branding.</Alert>;
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 950, letterSpacing: -0.5 }}>Tenant Branding</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        Change theme color and upload a tenant logo (S3 or local fallback). Applied across the UI using React Context + MUI ThemeProvider.
      </Typography>

      <Card elevation={0} sx={{ mt: 2, border: "1px solid #e6e8f0" }}>
        <CardContent>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems="center">
            <Avatar src={branding?.logoUrl || ""} variant="rounded" sx={{ width: 86, height: 86 }}>
              {(companyName || tenantId || "T").slice(0,1)}
            </Avatar>

            <Stack spacing={2} sx={{ flex: 1, width: "100%" }}>
              <TextField label="Company name" value={companyName} onChange={(e)=>setCompanyName(e.target.value)} />
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField label="Primary color (hex)" value={primaryColor} onChange={(e)=>setPrimaryColor(e.target.value)} sx={{ flex: 1 }} />
                <Button variant="outlined" component="label">
                  Upload logo
                  <input hidden type="file" accept="image/*" onChange={(e)=> e.target.files?.[0] && uploadLogo(e.target.files[0])} />
                </Button>
              </Stack>

              <Stack direction="row" spacing={1}>
                <Button variant="contained" onClick={save}>Save</Button>
                <Box sx={{ width: 24, height: 24, borderRadius: 2, bgcolor: primaryColor, border: "1px solid #e6e8f0" }} />
              </Stack>

              {err ? <Alert severity="error">{err}</Alert> : null}
              {ok ? <Alert severity="success">{ok}</Alert> : null}
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
