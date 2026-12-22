export default {
  role: "admin",
  label: "Admin",
  landingPage: "overview",
  sections: [
    { group: "WORKSPACE", pages: [
      { id: "overview", label: "Overview" },
      { id: "conversations", label: "Conversations" },
      { id: "workload", label: "Work allocation" },
      { id: "followups", label: "Follow-ups" }
    ]},
    { group: "COLLABORATION", pages: [{ id: "team", label: "Contact to Owner" }] },
    { group: "GOVERNANCE", pages: [{ id: "activity", label: "Activity history" }] }
  ]
};
