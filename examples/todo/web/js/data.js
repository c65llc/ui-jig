// The demo's lists and tasks. The clock is fixed (Wednesday 10 March 2027,
// 10:24) so screenshots never drift.

export const NOW = new Date(2027, 2, 10, 10, 24);

export const SMART = [
  { id: "my-day", name: "My Day", icon: "sun" },
  { id: "important", name: "Important", icon: "star" },
  { id: "planned", name: "Planned", icon: "calendar" },
  { id: "all", name: "Tasks", icon: "home" },
];

export const LISTS = [
  { id: "groceries", name: "Groceries", tag: "sage", group: "Home" },
  { id: "garden", name: "Garden", tag: "amber", group: "Home" },
  { id: "launch", name: "Spring launch", tag: "sky", group: "Work" },
  { id: "reading", name: "Reading list", tag: "violet", group: "" },
  { id: "trip", name: "Lisbon trip", tag: "coral", group: "" },
];

export const TAGS = ["sky", "sage", "coral", "amber", "violet", "teal"];

const d = (m, day) => new Date(2027, m, day);

export function seedTasks() {
  let n = 0;
  const t = (title, list, more = {}) => ({ id: more.id ?? `t${++n}`, title, list, done: false, important: false, myDay: false, due: null, remind: null, steps: [], notes: "", created: d(2, 1), ...more });
  return [
    t("Oat milk", "groceries", { id: "oat-milk", myDay: true }),
    t("Sourdough loaf", "groceries", { myDay: true }),
    t("Coffee beans", "groceries", { important: true, notes: "The Ethiopian one from the market stall." }),
    t("Lemons", "groceries"),
    t("Eggs", "groceries", { done: true }),
    t("Basil", "groceries", { done: true }),
    t("Plan the garden", "garden", { id: "plan-garden", important: true, due: d(2, 14), steps: [{ t: "Measure the beds", done: true }, { t: "Pick three tomato varieties", done: false }, { t: "Order seed potatoes", done: false }], notes: "South bed gets the most sun. Keep the herbs near the door." }),
    t("Fix the hose reel", "garden", { due: d(2, 20) }),
    t("Turn the compost", "garden", { done: true }),
    t("Write the launch post", "launch", { id: "launch-post", myDay: true, important: true, due: d(2, 10), remind: "Today, 2:00 PM", steps: [{ t: "Outline", done: true }, { t: "First draft", done: false }, { t: "Screenshots from the demo", done: false }] }),
    t("Review the release checklist", "launch", { due: d(2, 11) }),
    t("Book the retro room", "launch", { due: d(2, 17) }),
    t("Send the beta invites", "launch", { done: true }),
    t("Update the changelog", "launch", { done: true }),
    t("The Overstory", "reading"),
    t("Piranesi", "reading", { important: true }),
    t("A Psalm for the Wild-Built", "reading", { done: true }),
    t("Renew passport", "trip", { important: true, due: d(2, 12), myDay: true }),
    t("Book the tram tour", "trip", { due: d(2, 20) }),
    t("Pack adapters", "trip", { due: d(2, 23) }),
  ];
}
