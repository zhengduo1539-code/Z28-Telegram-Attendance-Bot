export default {
  role: "owner",
  label: "Owner",
  landingPage: "overview",
  sections: [
    { group: "WORKSPACE", pages: [
      { id: "overview", label: "Overview" },
      { id: "conversations", label: "Conversations" },
      { id: "workload", label: "Work allocation" },
      { id: "followups", label: "Follow-ups" }
    ]},
    { group: "COLLABORATION", pages: [{ id: "team", label: "Agent Messages" }] },
    { group: "ADMINISTRATION", pages: [
      { id: "accounts", label: "Team access" },
      { id: "activity", label: "Audit trail" }
    ]}
  ]
};
