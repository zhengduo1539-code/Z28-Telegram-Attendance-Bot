import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const [server, app, html, build] = await Promise.all([
  read("artifacts/api-server/src/storyverse.ts"),
  read("artifacts/api-server/src/app.ts"),
  read("artifacts/api-server/src/storyverse/index.html"),
  read("artifacts/api-server/build.mjs"),
]);
for (const collection of ["storyverse_users","storyverse_stories","storyverse_chapters","storyverse_library","storyverse_likes","storyverse_follows","storyverse_comments","storyverse_reports","storyverse_notifications","storyverse_reading_progress"]) {
  assert.ok(server.includes(collection), "missing isolated collection " + collection);
}
for (const route of ["/auth/register","/auth/login","/auth/claim-owner","/stories","/me/stories","/stories/:storyId/chapters","/chapters/:chapterId/comments","/admin/reports","/me/profile","/me/notifications","/me/notifications/count","/recommendations","/me/reading-progress"]) {
  assert.ok(server.includes(route), "missing StoryVerse API route " + route);
}
assert.ok(app.includes('app.use("/storyverse", storyVerseUiRouter)'));
assert.ok(app.includes('app.use("/api/storyverse", storyVerseApiRouter)'));
assert.ok(build.includes("storyverse\\/index\\.html"), "StoryVerse HTML text loader is not enabled");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length, 1, "expected one inline StoryVerse application script");
new vm.Script(scripts[0][1], { filename: "storyverse-inline.js" });
assert.ok(html.includes("Author Studio") && html.includes("My Library") && html.includes("Discover"));
assert.ok(html.includes("Profile details") && html.includes("Picked for you") && html.includes("Notifications") && html.includes("Activate owner access"));
assert.ok(html.includes("owner-claim-form"), "owner activation UI should be available to the configured account");
assert.ok(server.includes('post("/auth/claim-owner"') && server.includes('STORYVERSE_ADMIN_SETUP_TOKEN'), "owner access must require a one-time activation token");
assert.ok(server.includes('ownerSetupVerifiedAt'), "admin routes must require verified owner setup");
assert.ok(server.includes('ownerSlot: "storyverse-owner"'), "only one verified StoryVerse owner may be assigned");
assert.ok(server.includes('createNotifications(notifications'), "community events should create user-scoped notifications");
assert.ok(server.includes('post("/me/reading-progress"') && server.includes('delete("/me/reading-progress/:storyId"'), "reading progress must be account-scoped and removable");
assert.ok(server.includes('sv_reading_progress_unique'), "reading progress needs one record per user/story");
assert.ok(html.includes("Continue reading") && html.includes("reading-progress") && html.includes('data-action="continue-reading"'), "reader UI must show and resume saved progress");
console.log("StoryVerse integration and inline client checks passed.");
