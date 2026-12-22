export default {
  role: "admin",
  label: "Admin",
  landingPage: "overview",
  sections: [
    { group: "OPERATIONS", pages: [
      { id: "overview", label: "Operations desk" },
      { id: "conversations", label: "Conversations" },
      { id: "workload", label: "Work allocation" },
      { id: "followups", label: "Follow-ups" }
    ]},
    { group: "DIRECT SUPPORT", pages: [
      { id: "team", label: "Contact to Owner" },
      { id: "activity", label: "Activity history" }
    ]}
  ]
};
