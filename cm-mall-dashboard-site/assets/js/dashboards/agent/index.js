export default {
  role: "agent",
  label: "Agent",
  landingPage: "overview",
  sections: [
    { group: "MY WORK", pages: [
      { id: "overview", label: "My overview" },
      { id: "conversations", label: "My conversations" },
      { id: "followups", label: "My follow-ups" }
    ]},
    { group: "COLLABORATION", pages: [{ id: "team", label: "Contact to Owner" }] },
    { group: "HISTORY", pages: [{ id: "activity", label: "My activity" }] }
  ]
};
