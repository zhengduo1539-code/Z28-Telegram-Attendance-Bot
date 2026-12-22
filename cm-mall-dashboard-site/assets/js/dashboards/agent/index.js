export default {
  role: "agent",
  label: "Agent",
  landingPage: "overview",
  sections: [
    { group: "MY WORK", pages: [
      { id: "overview", label: "My workbench" },
      { id: "conversations", label: "My conversations" },
      { id: "followups", label: "My follow-ups" }
    ]},
    { group: "DIRECT SUPPORT", pages: [
      { id: "team", label: "Contact to Owner" },
      { id: "activity", label: "My activity" }
    ]}
  ]
};
