"use client";

import { useForm } from "@tanstack/react-form";
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  FormControlLabel,
  MenuItem,
  Paper,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import {
  BusinessRole,
  businessRoles,
  defaultFoundationWorkspaceSnapshot,
  FoundationWorkspaceSnapshot,
  LedgerAccountType,
  ledgerAccountTypes,
} from "@accounting-software/domain";
import { useEffect, useState } from "react";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api";

type MemberDraft = {
  fullName: string;
  email: string;
  role: BusinessRole;
};

type FiscalYearDraft = {
  label: string;
  startsOn: string;
  endsOn: string;
  locked: boolean;
};

type AccountDraft = {
  code: string;
  name: string;
  type: LedgerAccountType;
  parentCode: string;
  gstRelevant: boolean;
};

const emptyMember: MemberDraft = {
  fullName: "",
  email: "",
  role: businessRoles[1],
};

const emptyFiscalYear: FiscalYearDraft = {
  label: "",
  startsOn: "",
  endsOn: "",
  locked: false,
};

const emptyAccount: AccountDraft = {
  code: "",
  name: "",
  type: ledgerAccountTypes[0],
  parentCode: "",
  gstRelevant: false,
};

export function FoundationWorkspace() {
  const [workspace, setWorkspace] = useState<FoundationWorkspaceSnapshot>(defaultFoundationWorkspaceSnapshot);
  const [status, setStatus] = useState<string>("Loading foundation workspace...");
  const [error, setError] = useState<string>("");
  const [memberDraft, setMemberDraft] = useState(emptyMember);
  const [fiscalYearDraft, setFiscalYearDraft] = useState(emptyFiscalYear);
  const [accountDraft, setAccountDraft] = useState(emptyAccount);

  const companyForm = useForm({
    defaultValues: workspace.company,
    onSubmit: async ({ value }) => {
      await requestJson("/company/profile", {
        method: "PUT",
        body: JSON.stringify({
          ...value,
          gstin: value.gstin?.trim() ? value.gstin.trim() : undefined,
        }),
      });
      await refreshWorkspace("Company profile updated.");
    },
  });

  useEffect(() => {
    void refreshWorkspace("Foundation workspace ready.");
  }, []);

  useEffect(() => {
    companyForm.reset(workspace.company);
  }, [workspace.company]);

  async function refreshWorkspace(successMessage?: string) {
    try {
      const snapshot = await requestJson<FoundationWorkspaceSnapshot>("/foundation/workspace");
      setWorkspace(snapshot);
      setError("");
      if (successMessage) {
        setStatus(successMessage);
      }
    } catch {
      setWorkspace(defaultFoundationWorkspaceSnapshot);
      setError("API is unavailable right now, so the workspace is showing local seed data.");
      setStatus("Using local seed data.");
    }
  }

  async function inviteMember() {
    try {
      await requestJson("/company/members", {
        method: "POST",
        body: JSON.stringify(memberDraft),
      });
      setMemberDraft(emptyMember);
      await refreshWorkspace("Member invited.");
    } catch (requestError) {
      setError(normalizeError(requestError));
    }
  }

  async function createFiscalYear() {
    try {
      await requestJson("/company/fiscal-years", {
        method: "POST",
        body: JSON.stringify(fiscalYearDraft),
      });
      setFiscalYearDraft(emptyFiscalYear);
      await refreshWorkspace("Fiscal year added.");
    } catch (requestError) {
      setError(normalizeError(requestError));
    }
  }

  async function createAccount() {
    try {
      await requestJson("/accounting/chart-of-accounts", {
        method: "POST",
        body: JSON.stringify({
          ...accountDraft,
          parentCode: accountDraft.parentCode || undefined,
        }),
      });
      setAccountDraft(emptyAccount);
      await refreshWorkspace("Account added to the chart.");
    } catch (requestError) {
      setError(normalizeError(requestError));
    }
  }

  return (
    <Box sx={{ py: { xs: 4, md: 6 } }}>
      <Container maxWidth="xl">
        <Stack spacing={3}>
          <Paper elevation={0} sx={{ p: { xs: 3, md: 4 }, borderRadius: 5 }}>
            <Stack spacing={2}>
              <Chip label="Phase A in motion" color="secondary" sx={{ alignSelf: "flex-start" }} />
              <Typography variant="h2" sx={{ fontFamily: "var(--font-display)", letterSpacing: "-0.04em" }}>
                Foundation workspace
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 760 }}>
                Start with company controls that every later workflow depends on: business setup, fiscal year
                governance, role-aware team access, seeded ledger accounts, and a locked audit trail of admin activity.
              </Typography>
              <StatusPanel status={status} error={error} />
            </Stack>
          </Paper>

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, lg: 7 }}>
              <Paper elevation={0} sx={{ p: 3, borderRadius: 5 }}>
                <Stack spacing={2.5}>
                  <Typography variant="h4">Company setup</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Capture the business identity, GST details, and base state used by downstream tax and posting rules.
                  </Typography>

                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      void companyForm.handleSubmit();
                    }}>
                    <Grid container spacing={2}>
                      <Grid size={{ xs: 12, md: 6 }}>
                        <companyForm.Field name="legalName">
                          {(field) => (
                            <TextField
                              fullWidth
                              label="Legal name"
                              value={field.state.value}
                              onBlur={field.handleBlur}
                              onChange={(event) => field.handleChange(event.target.value)}
                            />
                          )}
                        </companyForm.Field>
                      </Grid>
                      <Grid size={{ xs: 12, md: 6 }}>
                        <companyForm.Field name="tradeName">
                          {(field) => (
                            <TextField
                              fullWidth
                              label="Trade name"
                              value={field.state.value}
                              onBlur={field.handleBlur}
                              onChange={(event) => field.handleChange(event.target.value)}
                            />
                          )}
                        </companyForm.Field>
                      </Grid>
                      <Grid size={{ xs: 12, md: 4 }}>
                        <companyForm.Field name="gstin">
                          {(field) => (
                            <TextField
                              fullWidth
                              label="GSTIN"
                              value={field.state.value ?? ""}
                              onBlur={field.handleBlur}
                              onChange={(event) => field.handleChange(event.target.value.toUpperCase())}
                            />
                          )}
                        </companyForm.Field>
                      </Grid>
                      <Grid size={{ xs: 12, md: 4 }}>
                        <companyForm.Field name="businessType">
                          {(field) => (
                            <TextField
                              select
                              fullWidth
                              label="Business type"
                              value={field.state.value}
                              onChange={(event) =>
                                field.handleChange(event.target.value as typeof workspace.company.businessType)
                              }>
                              <MenuItem value="goods">Goods</MenuItem>
                              <MenuItem value="services">Services</MenuItem>
                              <MenuItem value="mixed">Mixed</MenuItem>
                            </TextField>
                          )}
                        </companyForm.Field>
                      </Grid>
                      <Grid size={{ xs: 12, md: 4 }}>
                        <companyForm.Field name="baseStateCode">
                          {(field) => (
                            <TextField
                              fullWidth
                              label="Base state code"
                              value={field.state.value}
                              onBlur={field.handleBlur}
                              onChange={(event) => field.handleChange(event.target.value)}
                            />
                          )}
                        </companyForm.Field>
                      </Grid>
                      <Grid size={{ xs: 12 }}>
                        <companyForm.Field name="timezone">
                          {(field) => (
                            <TextField
                              fullWidth
                              label="Timezone"
                              value={field.state.value}
                              onBlur={field.handleBlur}
                              onChange={(event) => field.handleChange(event.target.value)}
                            />
                          )}
                        </companyForm.Field>
                      </Grid>
                    </Grid>

                    <Stack direction="row" justifyContent="flex-end" sx={{ mt: 2.5 }}>
                      <Button type="submit" variant="contained" color="secondary">
                        Save company setup
                      </Button>
                    </Stack>
                  </form>
                </Stack>
              </Paper>
            </Grid>

            <Grid size={{ xs: 12, lg: 5 }}>
              <Paper elevation={0} sx={{ p: 3, borderRadius: 5, height: "100%" }}>
                <Stack spacing={2.5}>
                  <Typography variant="h4">Workspace team</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Roles are intentionally narrow in v1 so task ownership and access stay clear.
                  </Typography>

                  <Grid container spacing={1.5}>
                    {workspace.members.map((member) => (
                      <Grid key={member.id} size={{ xs: 12 }}>
                        <Paper
                          elevation={0}
                          sx={{ p: 2, borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
                          <Stack direction="row" justifyContent="space-between" spacing={2}>
                            <div>
                              <Typography variant="subtitle1">{member.fullName}</Typography>
                              <Typography variant="body2" color="text.secondary">
                                {member.email}
                              </Typography>
                            </div>
                            <Stack alignItems="flex-end" spacing={1}>
                              <Chip label={member.role.replace("_", " / ")} variant="outlined" />
                              <Chip
                                label={member.status}
                                color={member.status === "active" ? "secondary" : "default"}
                                size="small"
                              />
                            </Stack>
                          </Stack>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>

                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        label="Team member"
                        value={memberDraft.fullName}
                        onChange={(event) =>
                          setMemberDraft((current) => ({ ...current, fullName: event.target.value }))
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        label="Email"
                        value={memberDraft.email}
                        onChange={(event) => setMemberDraft((current) => ({ ...current, email: event.target.value }))}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, md: 8 }}>
                      <TextField
                        select
                        fullWidth
                        label="Role"
                        value={memberDraft.role}
                        onChange={(event) =>
                          setMemberDraft((current) => ({
                            ...current,
                            role: event.target.value as (typeof businessRoles)[number],
                          }))
                        }>
                        {businessRoles.map((role) => (
                          <MenuItem key={role} value={role}>
                            {role.replace("_", " / ")}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                      <Button fullWidth variant="contained" sx={{ height: "100%" }} onClick={() => void inviteMember()}>
                        Invite
                      </Button>
                    </Grid>
                  </Grid>
                </Stack>
              </Paper>
            </Grid>

            <Grid size={{ xs: 12, lg: 5 }}>
              <Paper elevation={0} sx={{ p: 3, borderRadius: 5, height: "100%" }}>
                <Stack spacing={2.5}>
                  <Typography variant="h4">Fiscal year control</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Keep posting periods explicit from day one. Future journal posting and report locks will hang off
                    this timeline.
                  </Typography>

                  <Stack spacing={1.5}>
                    {workspace.company.fiscalYears.map((year) => (
                      <Paper
                        key={year.label}
                        elevation={0}
                        sx={{ p: 2, borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
                        <Stack direction="row" justifyContent="space-between" spacing={2}>
                          <div>
                            <Typography variant="subtitle1">{year.label}</Typography>
                            <Typography variant="body2" color="text.secondary">
                              {year.startsOn} to {year.endsOn}
                            </Typography>
                          </div>
                          <Chip label={year.locked ? "Locked" : "Open"} color={year.locked ? "default" : "secondary"} />
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>

                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        label="Fiscal year label"
                        value={fiscalYearDraft.label}
                        onChange={(event) =>
                          setFiscalYearDraft((current) => ({ ...current, label: event.target.value }))
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField
                        fullWidth
                        type="date"
                        label="Starts on"
                        InputLabelProps={{ shrink: true }}
                        value={fiscalYearDraft.startsOn}
                        onChange={(event) =>
                          setFiscalYearDraft((current) => ({ ...current, startsOn: event.target.value }))
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField
                        fullWidth
                        type="date"
                        label="Ends on"
                        InputLabelProps={{ shrink: true }}
                        value={fiscalYearDraft.endsOn}
                        onChange={(event) =>
                          setFiscalYearDraft((current) => ({ ...current, endsOn: event.target.value }))
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12, md: 8 }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={fiscalYearDraft.locked}
                            onChange={(event) =>
                              setFiscalYearDraft((current) => ({ ...current, locked: event.target.checked }))
                            }
                          />
                        }
                        label="Start locked"
                      />
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                      <Button
                        fullWidth
                        variant="contained"
                        sx={{ height: "100%" }}
                        onClick={() => void createFiscalYear()}>
                        Add year
                      </Button>
                    </Grid>
                  </Grid>
                </Stack>
              </Paper>
            </Grid>

            <Grid size={{ xs: 12, lg: 7 }}>
              <Paper elevation={0} sx={{ p: 3, borderRadius: 5, height: "100%" }}>
                <Stack spacing={2.5}>
                  <Typography variant="h4">Chart of accounts</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Seed the GST-aware finance backbone now, then extend it gradually as sales, purchases, and banking
                    modules come online.
                  </Typography>

                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Code</TableCell>
                          <TableCell>Name</TableCell>
                          <TableCell>Type</TableCell>
                          <TableCell>GST</TableCell>
                          <TableCell>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {workspace.chartOfAccounts.map((account) => (
                          <TableRow key={account.id}>
                            <TableCell>{account.code}</TableCell>
                            <TableCell>{account.name}</TableCell>
                            <TableCell sx={{ textTransform: "capitalize" }}>{account.type}</TableCell>
                            <TableCell>{account.gstRelevant ? "Yes" : "No"}</TableCell>
                            <TableCell>
                              <Chip
                                size="small"
                                label={account.system ? "System" : "Custom"}
                                color={account.system ? "default" : "secondary"}
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>

                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12, md: 3 }}>
                      <TextField
                        fullWidth
                        label="Code"
                        value={accountDraft.code}
                        onChange={(event) => setAccountDraft((current) => ({ ...current, code: event.target.value }))}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                      <TextField
                        fullWidth
                        label="Account name"
                        value={accountDraft.name}
                        onChange={(event) => setAccountDraft((current) => ({ ...current, name: event.target.value }))}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, md: 3 }}>
                      <TextField
                        select
                        fullWidth
                        label="Type"
                        value={accountDraft.type}
                        onChange={(event) =>
                          setAccountDraft((current) => ({
                            ...current,
                            type: event.target.value as (typeof ledgerAccountTypes)[number],
                          }))
                        }>
                        {ledgerAccountTypes.map((type) => (
                          <MenuItem key={type} value={type}>
                            {type}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, md: 2 }}>
                      <TextField
                        fullWidth
                        label="Parent"
                        value={accountDraft.parentCode}
                        onChange={(event) =>
                          setAccountDraft((current) => ({ ...current, parentCode: event.target.value }))
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12, md: 8 }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={accountDraft.gstRelevant}
                            onChange={(event) =>
                              setAccountDraft((current) => ({ ...current, gstRelevant: event.target.checked }))
                            }
                          />
                        }
                        label="GST relevant"
                      />
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                      <Button
                        fullWidth
                        variant="contained"
                        sx={{ height: "100%" }}
                        onClick={() => void createAccount()}>
                        Add account
                      </Button>
                    </Grid>
                  </Grid>
                </Stack>
              </Paper>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Paper elevation={0} sx={{ p: 3, borderRadius: 5 }}>
                <Stack spacing={2}>
                  <Typography variant="h4">Audit trail</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Foundation changes append events only. There are no update or delete actions for audit entries.
                  </Typography>

                  <Stack spacing={1.25}>
                    {workspace.auditTrail.map((event) => (
                      <Paper
                        key={event.id}
                        elevation={0}
                        sx={{ p: 2, borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
                        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={1}>
                          <div>
                            <Typography variant="subtitle2">{event.summary}</Typography>
                            <Typography variant="body2" color="text.secondary">
                              {event.actorName} · {event.action} · {event.entityType}
                            </Typography>
                          </div>
                          <Typography variant="body2" color="text.secondary">
                            {new Date(event.occurredAt).toLocaleString()}
                          </Typography>
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>
                </Stack>
              </Paper>
            </Grid>
          </Grid>
        </Stack>
      </Container>
    </Box>
  );
}

function StatusPanel({ status, error }: { status: string; error: string }) {
  return (
    <Stack spacing={1.25}>
      <Alert severity={error ? "warning" : "success"}>{error || status}</Alert>
    </Stack>
  );
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return (await response.json()) as T;
}

function normalizeError(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Something went wrong while saving the foundation change.";
}
