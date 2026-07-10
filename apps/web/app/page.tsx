import AccountBalanceRoundedIcon from "@mui/icons-material/AccountBalanceRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import Link from "next/link";
import { Box, Button, Chip, Container, Divider, Paper, Stack, Typography } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { accountingModules, businessRoles, defaultCompanyProfile, v1DeliveryPhases } from "@accounting-software/domain";

const quickStats = [
  {
    label: "Target Market",
    value: "India SMBs",
    accent: "GST-ready workflows",
  },
  {
    label: "Core Runtime",
    value: "NestJS + Next.js",
    accent: "Node.js system of record",
  },
  {
    label: "Inventory Method",
    value: "Weighted Average",
    accent: "Single logical stock pool",
  },
];

const domainCards = [
  {
    title: "Accounting Engine",
    icon: <AccountBalanceRoundedIcon fontSize="small" />,
    detail: "Double-entry posting, fiscal years, audit trail, and report foundations.",
  },
  {
    title: "Sales + Purchases",
    icon: <ReceiptLongRoundedIcon fontSize="small" />,
    detail: "Invoices, bills, receipts, vendor payments, and aging workflows.",
  },
  {
    title: "Inventory",
    icon: <Inventory2RoundedIcon fontSize="small" />,
    detail: "Stock movements from opening stock, purchases, sales, and adjustments.",
  },
  {
    title: "Growth Layer",
    icon: <TrendingUpRoundedIcon fontSize="small" />,
    detail: "Search, smart defaults, duplicate warnings, and validation hints through AI assist.",
  },
];

export default function HomePage() {
  return (
    <Box sx={{ py: { xs: 4, md: 6 } }}>
      <Container maxWidth="xl">
        <Paper
          elevation={0}
          sx={{
            overflow: "hidden",
            borderRadius: 6,
            border: "1px solid",
            borderColor: "rgba(16, 42, 51, 0.08)",
            background:
              "linear-gradient(135deg, rgba(15, 59, 72, 0.96) 0%, rgba(27, 111, 128, 0.96) 60%, rgba(216, 154, 74, 0.92) 100%)",
            color: "common.white",
          }}>
          <Stack spacing={4} sx={{ p: { xs: 3, md: 6 } }}>
            <Stack spacing={2}>
              <Chip
                label="V1 foundation now in development"
                sx={{
                  alignSelf: "flex-start",
                  color: "common.white",
                  bgcolor: "rgba(255,255,255,0.14)",
                  backdropFilter: "blur(8px)",
                }}
              />
              <Typography variant="h1" sx={{ maxWidth: 760 }}>
                Finance, inventory, and GST bookkeeping for modern Indian SMB teams.
              </Typography>
              <Typography variant="h6" sx={{ maxWidth: 720, color: "rgba(255,255,255,0.82)" }}>
                The first milestone prioritizes company setup, role-aware collaboration, chart of accounts, fiscal
                controls, and a serious data-entry shell that can grow into full accounting operations.
              </Typography>
            </Stack>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Button component={Link} href="/workspace" variant="contained" color="secondary">
                Open Foundation Workspace
              </Button>
              <Button
                component="a"
                href="#delivery-phases"
                variant="outlined"
                sx={{ color: "common.white", borderColor: "rgba(255,255,255,0.35)" }}>
                Review Delivery Phases
              </Button>
            </Stack>

            <Grid container spacing={2}>
              {quickStats.map((stat) => (
                <Grid key={stat.label} size={{ xs: 12, md: 4 }}>
                  <Paper
                    elevation={0}
                    sx={{
                      height: "100%",
                      p: 3,
                      borderRadius: 4,
                      bgcolor: "rgba(255,255,255,0.12)",
                      border: "1px solid rgba(255,255,255,0.18)",
                    }}>
                    <Typography variant="overline" sx={{ color: "rgba(255,255,255,0.7)" }}>
                      {stat.label}
                    </Typography>
                    <Typography variant="h4" sx={{ mt: 1 }}>
                      {stat.value}
                    </Typography>
                    <Typography variant="body1" sx={{ mt: 1, color: "rgba(255,255,255,0.8)" }}>
                      {stat.accent}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Stack>
        </Paper>

        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 5, height: "100%" }}>
              <Stack spacing={3}>
                <div>
                  <Typography variant="h3">Platform shape</Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mt: 1.5 }}>
                    Core transactions live in the Node backend. The Python AI service stays narrow by design, handling
                    only assistive features that should never own accounting truth.
                  </Typography>
                </div>

                <Grid container spacing={2}>
                  {domainCards.map((card) => (
                    <Grid key={card.title} size={{ xs: 12, md: 6 }}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 2.5,
                          borderRadius: 4,
                          border: "1px solid",
                          borderColor: "divider",
                          height: "100%",
                        }}>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              display: "grid",
                              placeItems: "center",
                              borderRadius: 2.5,
                              bgcolor: "secondary.light",
                              color: "secondary.contrastText",
                            }}>
                            {card.icon}
                          </Box>
                          <Typography variant="h6">{card.title}</Typography>
                        </Stack>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                          {card.detail}
                        </Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </Stack>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, lg: 4 }}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 5, height: "100%" }}>
              <Typography variant="h5">Business profile seed</Typography>
              <Stack spacing={1.5} sx={{ mt: 2.5 }}>
                <ProfileRow label="Legal Name" value={defaultCompanyProfile.legalName} />
                <ProfileRow label="Trade Name" value={defaultCompanyProfile.tradeName} />
                <ProfileRow label="GSTIN" value={defaultCompanyProfile.gstin ?? "Pending"} />
                <ProfileRow label="Currency" value={defaultCompanyProfile.currencyCode} />
                <ProfileRow label="Timezone" value={defaultCompanyProfile.timezone} />
              </Stack>

              <Divider sx={{ my: 3 }} />

              <Typography variant="subtitle1">Workspace roles</Typography>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1.5 }}>
                {businessRoles.map((role) => (
                  <Chip key={role} label={role.replace("_", " / ")} variant="outlined" />
                ))}
              </Stack>

              <Typography variant="subtitle1" sx={{ mt: 3 }}>
                Domain modules
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1.5 }}>
                {accountingModules.map((module) => (
                  <Chip key={module} label={module} color="secondary" variant="outlined" />
                ))}
              </Stack>
            </Paper>
          </Grid>
        </Grid>

        <Paper id="delivery-phases" elevation={0} sx={{ mt: 3, p: 3, borderRadius: 5 }}>
          <Typography variant="h3">Delivery phases</Typography>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            {v1DeliveryPhases.map((phase) => (
              <Grid key={phase.id} size={{ xs: 12, md: 6, xl: 4 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: 4,
                    border: "1px solid",
                    borderColor: "divider",
                    height: "100%",
                  }}>
                  <Typography variant="overline" color="secondary.main">
                    Phase {phase.id}
                  </Typography>
                  <Typography variant="h6" sx={{ mt: 0.5 }}>
                    {phase.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                    {phase.focus}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Container>
    </Box>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" justifyContent="space-between" spacing={2}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={700}>
        {value}
      </Typography>
    </Stack>
  );
}
