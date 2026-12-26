import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const [server, app, htmlSource, build, designSystem, appStyles, redesignStyles] = await Promise.all([
  read("artifacts/api-server/src/storyverse.ts"),
  read("artifacts/api-server/src/app.ts"),
  read("artifacts/api-server/src/storyverse/index.html"),
  read("artifacts/api-server/build.mjs"),
  read("artifacts/api-server/src/storyverse/design-system.css"),
  read("artifacts/api-server/src/storyverse/app.css"),
  read("artifacts/api-server/src/storyverse/redesign.css"),
]);
const html = htmlSource.replace("<!-- STORYVERSE_DESIGN_SYSTEM -->", "<!-- STORYVERSE_DESIGN_SYSTEM -->\n<style>" + designSystem + "\n</style>\n<style>" + appStyles + "\n</style>\n<style>" + redesignStyles + "\n</style>");
assert.ok(!/<style(?:\s|>)/i.test(htmlSource), "StoryVerse source HTML must not embed a large inline stylesheet");
assert.ok(htmlSource.includes("<!-- STORYVERSE_DESIGN_SYSTEM -->"), "StoryVerse stylesheet injection point is missing");
assert.ok(redesignStyles.includes("body.storyverse-app-shell .sv-home-hero") && redesignStyles.includes("body.storyverse-app-shell .sv-story-hero"), "the editorial redesign must cover Discover and story detail surfaces");
assert.ok(redesignStyles.includes("prefers-reduced-motion:reduce") && redesignStyles.includes("focus-visible"), "the editorial redesign must preserve reduced-motion and visible-focus accessibility");
for (const collection of ["storyverse_users","storyverse_stories","storyverse_chapters","storyverse_library","storyverse_likes","storyverse_follows","storyverse_comments","storyverse_reports","storyverse_notifications","storyverse_reading_progress","storyverse_bookmarks","storyverse_reading_lists","storyverse_password_resets"]) {
  assert.ok(server.includes(collection), "missing isolated collection " + collection);
}
for (const route of ["/auth/register","/auth/login","/auth/forgot-password","/auth/reset-password","/auth/change-password","/auth/logout-all","/auth/claim-owner","/stories","/me/stories","/stories/:storyId/chapters","/chapters/:chapterId/comments","/admin/reports","/me/profile","/me/notifications","/me/notifications/count","/recommendations","/me/reading-progress","/me/bookmarks","/me/reading-lists","/me/analytics","/me/engagement"]) {
  assert.ok(server.includes(route), "missing StoryVerse API route " + route);
}
assert.ok(app.includes('app.use("/storyverse", storyVerseUiRouter)'));
assert.ok(server.includes('get(["/", "", "/sign-in", "/create-account"]'), "sign-in and create-account need dedicated StoryVerse page routes");
assert.ok(server.includes("url.pathname = url.pathname.replace(") && server.includes(' + "/sign-in";'), "password reset emails must target the dedicated sign-in page");
assert.ok(app.includes('app.use("/api/storyverse", storyVerseApiRouter)'));
assert.ok(build.includes("storyverse\\/(?:index\\.html|design-system\\.css|app\\.css|redesign\\.css)"), "StoryVerse HTML and stylesheet text loaders are not enabled");
assert.ok(build.includes("design-system\\.css") && build.includes("app\\.css"), "StoryVerse CSS text loaders are not enabled");
assert.ok(server.includes('import designSystem from "./storyverse/design-system.css"') && server.includes('import appStyles from "./storyverse/app.css"') && server.includes('import redesignStyles from "./storyverse/redesign.css"'), "StoryVerse stylesheets must be imported separately");
assert.ok(server.includes('page.replace("<!-- STORYVERSE_DESIGN_SYSTEM -->"') && server.includes("data-storyverse-app-styles") && server.includes("data-storyverse-redesign"), "StoryVerse stylesheets must be injected into the page head in their intended cascade order");
assert.ok(html.includes("<!-- STORYVERSE_DESIGN_SYSTEM -->"), "StoryVerse design-system injection point is missing");
assert.ok(html.includes("new AbortController()") && html.includes("15000") && html.includes("The request timed out"), "StoryVerse API requests need a bounded timeout and actionable network errors");
assert.ok(html.includes('addEventListener("error"') && html.includes('addEventListener("unhandledrejection"'), "unhandled browser errors must be surfaced through the StoryVerse error boundary");
assert.ok(app.includes("Unhandled API request error") && app.includes("logger.error({ err: error"), "unhandled API errors must be logged without recording request bodies");
for (const token of [
  "--sv-color-canvas: #050505", "--sv-color-surface: #0d0d0d", "--sv-color-text: #f5f5f5",
  "--sv-color-border: #262626", "--sv-font-ui: \"DM Sans\", sans-serif",
  "--sv-font-display: \"Playfair Display\", Georgia, serif", "--sv-reader-page: #fff",
  '[data-reader-theme="sepia"]', '[data-reader-theme="dark"]',
  "--sv-motion-fast: 140ms", ".sv-focus-ring:focus-visible",
]) assert.ok(designSystem.includes(token), "missing StoryVerse design token or accessibility rule: " + token);
assert.ok(redesignStyles.includes("--sv-theme-canvas:#111827") && redesignStyles.includes("--sv-theme-gold:#d8b66d"), "Bookara-inspired navy and gold palette must be present");
assert.ok(redesignStyles.includes(".sv-home-hero::before") && redesignStyles.includes(".auth-visual") && redesignStyles.includes(".sv-author-analytics"), "homepage, authentication and author analytics need the shared visual direction");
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
assert.ok(server.includes('clean(req.query.sort, 16) === "oldest" ? 1 : -1') && server.includes('comments.find({ chapterId: id }).sort({ createdAt: sort })'), "chapter discussions must support newest and oldest ordering");
assert.ok(server.includes('parentCommentId = clean(req.body?.parentCommentId, 64)') && server.includes('parent["parentCommentId"]'), "replies must reference an existing top-level comment and prevent nested reply chains");
assert.ok(server.includes('parentCommentId ? { parentCommentId } : {}') && server.includes('type: "comment_reply"') && server.includes('recipients'), "threaded replies must remain in the existing comments collection and notify relevant participants");
assert.ok(server.includes('const parent = parentId ? byId.get(parentId) : null') && server.includes('replies: [] as Array<Record<string, unknown>>'), "discussion responses must group replies under their parent comment");
assert.ok(server.includes('post("/me/reading-progress"') && server.includes('delete("/me/reading-progress/:storyId"'), "reading progress must be account-scoped and removable");
assert.ok(server.includes('sv_reading_progress_unique'), "reading progress needs one record per user/story");
assert.ok(server.includes('sv_bookmark_unique'), "chapter bookmarks need one record per member/chapter");
assert.ok(server.includes('sv_reading_list_name_unique'), "reading list names must be unique per member");
assert.ok(server.includes("storyverse_bookmarks") && server.includes("storyverse_reading_lists"), "reader tools must use isolated StoryVerse collections");
assert.ok(html.includes("Continue reading") && html.includes("reading-progress") && html.includes('data-action="continue-reading"'), "reader UI must show and resume saved progress");
assert.ok(server.includes('scrollPercent: Math.max(0, Math.min(100, Math.round(Number(entry["scrollPercent"] || 0))))'), "reading progress API must return the saved in-chapter position");
assert.ok(server.includes('scrollPercent: Math.round(scrollPercent)') && server.includes('Reading position must be between 0 and 100.'), "reading position must be validated and stored as a bounded percentage");
assert.ok(html.includes('data-scroll-percent=') && html.includes('readChapter(id,Number(button.dataset.scrollPercent||0))'), "Continue Reading must restore the saved in-chapter position");
assert.ok(html.includes('window.addEventListener("pagehide"') && html.includes('navigator.sendBeacon(API+"/me/reading-progress"'), "reading position must be flushed when a reader leaves the page");
assert.ok(html.includes('if(state.view==="reader")await saveReadingPosition();'), "reader position must be saved before in-app navigation");
assert.ok(html.includes("Bookmark chapter") && html.includes("Bookmarked chapters"), "reader UI must support chapter bookmarks");
assert.ok(html.includes("Reading lists") && html.includes("reading-list-form"), "library UI must support personal reading lists");
assert.ok(html.includes("Story performance") && html.includes("/me/analytics"), "Author Studio must display lifetime story performance analytics");
assert.ok(server.includes('get("/me/engagement"') && server.includes('stories.find({ authorId })'), "creator engagement must be authenticated and limited to the current author's stories");
assert.ok(server.includes('parentCommentId: { $exists: true, $ne: null }') && server.includes('activeThreads'), "creator engagement must separately count replies and active parent threads");
assert.ok(server.includes('comments.find({ storyId: { $in: storyIds } }).sort({ createdAt: -1 }).limit(20)'), "creator engagement must return a bounded newest-first discussion feed");
assert.ok(html.includes("Creator engagement") && html.includes("Recent discussions") && html.includes("open-engagement-chapter"), "Author Studio must expose recent creator discussion activity");
assert.ok(html.includes("writerEngagement:null") && html.includes('api("/me/engagement")'), "Author Studio must load the creator engagement snapshot");

assert.ok(server.includes('sv_password_reset_token_unique') && server.includes('sv_password_reset_expiry'), "password reset tokens must be hashed, unique and expire automatically");
assert.ok(server.includes('randomBytes(32).toString("base64url")') && server.includes("tokenHash(token)"), "password reset tokens must be random and stored as hashes");
assert.ok(server.includes("sessionVersion") && server.includes('post("/auth/logout-all"'), "password changes and global sign-out must invalidate old sessions");
assert.ok(server.includes("emailDeliveryConfigured") && server.includes("api.resend.com/emails"), "password recovery email delivery must be explicitly configured");
assert.ok(html.includes("Forgot password?") && html.includes("Choose a new password"), "auth UI must expose password recovery and reset");
assert.ok(html.includes('href="/storyverse/sign-in"') && html.includes('href="/storyverse/create-account"'), "sign-in and create-account must have distinct page URLs");
assert.ok(html.includes('body.standalone-auth #backdrop.standalone-auth') && html.includes('document.body.classList.add("standalone-auth")'), "authentication routes must render as full pages instead of modal overlays");
assert.ok(html.includes('$("#create-account-open").addEventListener("click",()=>auth("register"))'), "the main navigation must link directly to Create account");
assert.ok(html.includes('leaveAuthPage({push:false,replace:true,welcomeMessage:mode==="register"?"Your StoryVerse account is ready.":"Welcome back to StoryVerse."})'), "successful authentication must return to the StoryVerse home page without a hard reload");
assert.ok(html.includes("Confirm password") && html.includes("password-strength"), "account creation must confirm and indicate password strength");
assert.ok(html.includes("Sign out all devices") && html.includes("confirm-backdrop"), "account security must support confirmed global sign-out");
assert.ok(html.includes("password-form") && html.includes("/auth/change-password"), "members must be able to change their password securely");
assert.ok(server.includes('url.hash = new URLSearchParams({ resetToken: token }).toString()'), "password reset token must stay in the URL fragment rather than request query");
assert.ok(html.includes("location.hash.replace"), "client must read reset token from the URL fragment");
assert.ok(html.includes('class="auth-visual"') && html.includes('class="auth-book"'), "standalone authentication pages must include StoryVerse-specific 3D book artwork");
assert.ok(html.includes("perspective:1100px") && html.includes("transform-style:preserve-3d") && html.includes("auth-book-float"), "book illustration must use layered 3D perspective and subtle motion");
assert.ok(!/\bcube\b/i.test(html), "StoryVerse authentication artwork must not contain a cube motif");
assert.ok(html.includes("@media(prefers-reduced-motion:reduce)") && html.includes(".auth-book,.auth-book-note{animation:none!important}"), "decorative 3D motion must respect reduced-motion preferences");
assert.ok(html.includes("auth-modal-layout") && html.includes("auth-content") && html.includes("auth-visual-footer"), "authentication pages must use the responsive split-panel layout");
assert.ok(html.includes('id="auth-mode-content"') && html.includes('classList.add("is-switching")'), "auth form content must animate independently from the persistent 3D book panel");
assert.ok(html.includes('event.preventDefault();auth(tab.dataset.authPage)') && html.includes('history.pushState({storyVerseAuth:mode}'), "sign-in and create-account tabs must switch in-page while synchronizing their URLs");
assert.ok(!html.includes('location.assign(mode==="register"?"/storyverse/create-account":"/storyverse/sign-in")'), "auth mode switching must not trigger full-page navigation");
assert.ok(html.includes("async function leaveAuthPage") && html.includes('history.replaceState({storyVerseHome:true},"","/storyverse/")'), "returning to StoryVerse must use a smooth in-app transition and avoid a redundant reload after authentication");
const leaveAuthStart=html.indexOf("async function leaveAuthPage(");
const leaveAuthEnd=html.indexOf("\nasync function act",leaveAuthStart);
const leaveAuthSource=html.slice(leaveAuthStart,leaveAuthEnd);
assert.ok(leaveAuthSource.includes("await discover()"), "returning from authentication must render the canonical Discover home using the signed-in user state");
assert.ok(leaveAuthSource.indexOf("await discover()") < leaveAuthSource.indexOf('backdrop.classList.add("hidden")'), "the complete signed-in home must be ready before the authentication panel is removed");
assert.ok(!leaveAuthSource.includes('if(state.view!=="discover"||$("#app .loading"))'), "auth return must not skip Discover rendering because the initial placeholder reports the discover state");

assert.ok(html.includes("authSessionChecking:true") && html.includes("state.authSessionChecking=false") && html.includes("state.authSessionChecking)return"), "auth submissions must wait until the initial session lookup completes");

assert.ok(html.includes('window.addEventListener("popstate"') && html.includes('auth(mode,{updateUrl:false,focus:false})'), "browser Back and Forward must restore the selected authentication mode");
assert.ok(html.indexOf('auth(resetToken?"reset":authMode,{immediate:true,updateUrl:false,focus:true})') < html.indexOf("await loadUser();state.authSessionChecking=false;"), "direct auth links must render the form before waiting for the session request");
assert.ok(html.includes("auth-page-leaving") && html.includes("auth-home-arrive"), "leaving authentication and returning home must use coordinated motion");


assert.ok(html.includes('class="hero sv-home-hero"') && html.includes('class="sv-open-book"'), "StoryVerse Discover must use the dark editorial hero and layered 3D book artwork");
assert.ok(html.includes('id="story-discovery"') && html.includes('id="genres"') && html.includes('id="story-grid"'), "homepage refresh must preserve the live story discovery, genre filters, and result grid");
assert.ok(html.includes('data-view="write"') && html.includes('data-view="library"'), "homepage CTAs must continue to route into Author Studio and My Library");
assert.ok(html.includes('class="sv-feature-grid"') && html.includes('class="sv-bottom-cta"'), "homepage must include product feature and closing CTA sections");
assert.ok(html.includes('$(".hero").insertAdjacentHTML("afterend",shelf)'), "signed-in Continue Reading must remain immediately below the homepage hero");


assert.ok(html.includes('content="#050505"') && html.includes("storyverse-dark-home"), "StoryVerse Discover must use its dark monochrome theme without changing the standalone auth surface");
assert.ok(html.includes('class="sv-open-book"') && html.includes("svBookDrift") && html.includes("prefers-reduced-motion"), "dark homepage must use a gently animated layered book illustration with reduced-motion support");
assert.ok(html.includes('data-nav-toggle') && html.includes('sv-nav-dropdown') && html.includes('aria-expanded'), "navigation must expose accessible hover and click dropdown menus");
assert.ok(html.includes("sv-action-arrow") && html.includes("translate(4px,-3px)") && html.includes("sv-hero-button:hover"), "homepage CTA arrows must animate on hover and focus");
assert.ok(html.includes('function setNav(){document.body.classList.toggle("storyverse-dark-home",state.view==="discover"&&!document.body.classList.contains("standalone-auth"))'), "dark theme must be limited to Discover and not dedicated sign-in pages");
assert.ok(html.includes('id="story-discovery"') && html.includes('id="genres"') && html.includes('id="story-grid"') && html.includes('data-view="library"') && html.includes('data-view="write"'), "dark homepage must preserve discovery and reader/writer navigation");


assert.ok(html.includes('sv-mega-dropdown') && html.includes('sv-mega-feature-reader') && html.includes('sv-mega-feature-writer') && html.includes('sv-mega-feature-community'), "StoryVerse navigation dropdowns must use consistent editorial mega-menu cards");
assert.ok(html.includes('width:468px') && html.includes('sv-mega-feature:hover>i'), "desktop mega menus must use the reference width and animate their corner arrows on hover");
assert.ok(html.includes('background:#ededed;color:#090909') && html.includes('#create-account-open:hover'), "header Create account CTA must use a light primary button that brightens on hover");
assert.ok(html.includes('body.storyverse-dark-home .search:hover input') && html.includes('width:220px'), "header search must stay compact until hover or focus expands it");
assert.ok(html.includes('sv-hero-button-secondary:hover') && html.includes('transform:translate(5px,-3px)'), "secondary hero CTA must be a text link with the same arrow hover motion");
assert.ok(html.includes('.sv-library-main .story-card:hover:after') && html.includes('content:"↗"'), "story cards must reveal a monochrome arrow affordance on hover");
assert.ok(html.includes('prefers-reduced-motion:reduce') && html.includes('sv-mega-feature'), "new hover transitions must respect reduced-motion preferences");


assert.ok(html.includes('body.storyverse-dark-home .sv-nav-group .sv-nav-dropdown.sv-mega-dropdown{display:grid') && html.includes('width:468px'), "desktop mega-menu width must override the compact dropdown base style");
assert.ok(html.includes('pointerenter",()=>trigger.setAttribute("aria-expanded","true")') && html.includes('pointerleave"'), "hover-opened navigation menus must keep aria-expanded synchronized");

assert.ok(html.includes('document.body.classList.toggle("storyverse-app-shell",!document.body.classList.contains("standalone-auth"))'), "the shared application shell must apply to every non-standalone-auth view");
assert.ok(html.includes("body.storyverse-app-shell .topbar") && html.includes("body.storyverse-app-shell .sv-nav-dropdown"), "the shared header and dropdown styles must not be limited to Discover");
assert.ok(html.includes("body.storyverse-app-shell .sv-nav-group .sv-nav-dropdown.sv-mega-dropdown") && html.includes("width: 468px"), "shared navigation must retain the editorial mega-menu layout");
assert.ok(html.includes("body.storyverse-app-shell footer") && html.includes("body.storyverse-app-shell #app"), "the shared shell must include the app content frame and footer");
assert.ok(html.includes('aria-controls="main-nav"') && html.includes('aria-expanded="false"'), "mobile navigation trigger must expose accessible state");
assert.ok(html.includes('$("#mobile-menu").setAttribute("aria-expanded",String(open))'), "mobile navigation state must stay synchronized with aria-expanded");
assert.ok(html.includes('$("#main-nav").classList.remove("open")') && html.includes('$("#mobile-menu").setAttribute("aria-expanded","false")'), "navigation selection and dismissal must close the mobile menu");
assert.ok(html.includes('document.addEventListener("keydown",(event)=>{if(event.key==="Escape"){$("#main-nav").classList.remove("open")'), "Escape must close the mobile navigation");
assert.ok(html.includes("@media (max-width: 720px)") && html.includes("body.storyverse-app-shell #main-nav.open"), "the shared navigation must have a dedicated mobile layout");

assert.ok(html.includes('async function openStory(id){') && html.includes('api("/stories/"+id)') && html.includes('api("/stories/"+id+"/chapters")'), "Story Detail must load its story and chapter data through the existing API routes");
assert.ok(html.includes('class="sv-story-detail-page"') && html.includes('class="sv-story-hero"') && html.includes('class="sv-story-cover-frame"'), "Story Detail must use the dedicated editorial page layout and cover frame");
assert.ok(html.includes('id="sv-story-title"') && html.includes('class="sv-story-summary"') && html.includes('class="sv-story-stats"'), "Story Detail must present an accessible title, summary, and story statistics");
assert.ok(html.includes('data-action="read-first"') && html.includes('data-action="read-chapter"'), "Story Detail must preserve Start Reading and per-chapter navigation actions");
assert.ok(html.includes('data-action="save"') && html.includes('data-action="like"') && html.includes('data-action="follow"') && html.includes('data-action="report-story"'), "Story Detail must preserve save, like, follow, and report actions");
assert.ok(html.includes('data-action="add-to-reading-list"') && html.includes('id="story-reading-list"'), "Story Detail must preserve adding a story to a member reading list");
assert.ok(html.includes('data-action="author"') && html.includes('class="sv-story-author-link author-link"'), "Story Detail must preserve navigation to its author profile");
assert.ok(html.includes('class="sv-chapter-list"') && html.includes('class="sv-chapter-item"') && html.includes('class="sv-chapter-empty"'), "Story Detail must show an ordered chapter list and a deliberate empty state");
assert.ok(html.includes('body.storyverse-app-shell .sv-story-detail-page') && html.includes('body.storyverse-app-shell .sv-story-hero'), "Story Detail styling must be scoped to the shared dark application shell");
assert.ok(html.includes('@media (max-width: 560px)') && html.includes('sv-story-cover-column') && html.includes('sv-chapter-open'), "Story Detail layout must adapt its cover, actions, and chapter list to mobile screens");
assert.ok(html.includes('prefers-reduced-motion: reduce') && html.includes('sv-story-cover-image'), "Story Detail hover motion must respect reduced-motion preferences");
assert.ok(html.includes('aria-labelledby="sv-story-title"') && html.includes('aria-labelledby="sv-chapters-title"') && html.includes('aria-label="Story statistics"'), "Story Detail sections must expose accessible names");


assert.ok(html.includes('const READER_PREFERENCES_KEY="storyverse.reader.preferences.v1"') && html.includes("function normalizeReaderPreferences(value)"), "reader preferences must be stored separately with validated defaults");
assert.ok(html.includes('localStorage.setItem(READER_PREFERENCES_KEY,JSON.stringify(readerPreferences))') && html.includes('localStorage.getItem(READER_PREFERENCES_KEY)'), "reader preferences must persist locally between visits");
assert.ok(html.includes('READER_THEMES=new Set(["light","sepia","dark"])') && html.includes('READER_LINE_HEIGHTS=new Set([1.7,1.9,2.1])'), "reader theme and line-spacing choices must be allow-listed");
assert.ok(html.includes('Math.max(16,Math.min(24,Math.round(fontSize)))'), "reader font-size preference must be bounded");
assert.ok(html.includes('data-reader-theme-choice="') && html.includes('id="reader-font-size"') && html.includes('id="reader-line-height"'), "reader must expose theme, text size, and line-spacing controls");
assert.ok(html.includes('const themeButton=event.target.closest("[data-reader-theme-choice]")') && html.includes('updateReaderPreferences({theme:themeButton.dataset.readerThemeChoice})') && html.includes('updateReaderPreferences({fontSize:event.target.value})') && html.includes('updateReaderPreferences({lineHeight:event.target.value})'), "reader preference controls must update the live reader");
assert.ok(html.includes('body.storyverse-app-shell .sv-reader[data-reader-theme="sepia"] .sv-reader-paper') && html.includes('body.storyverse-app-shell .sv-reader[data-reader-theme="dark"] .sv-reader-paper'), "reader must provide independent paper, sepia, and night palettes");
assert.ok(html.includes('aria-label="Chapter progress"') && html.includes('aria-valuemin="0" aria-valuemax="100"'), "reader must show accessible chapter progress");
assert.ok(html.includes('api("/me/reading-progress"') && html.includes('scrollPercent:safeResumePercent') && html.includes('window.scrollTo(0,contentTop+maxScroll*(safeResumePercent/100))'), "reader progress save and exact scroll restoration must remain available");
assert.ok(html.includes('api("/me/bookmarks/check/"+id)') && html.includes('data-action="bookmark-chapter"') && html.includes('data-action="remove-bookmark"'), "reader bookmark state and bookmark actions must remain connected to the existing API");
assert.ok(html.includes('api("/chapters/"+id+"/comments?sort="+encodeURIComponent(state.commentsSort||"newest"))') && html.includes('id="comment-form"'), "reader comments must continue to use the chapter comments API with the selected sort order");
assert.ok(html.includes("function renderReaderComments(comments)") && html.includes('id="reader-comment-sort"') && html.includes("aria-live=\"polite\""), "community discussion must expose readable timestamps, empty states and an accessible sort control");
assert.ok(html.includes('data-comment-reply-form=') && html.includes('data-action="toggle-comment-reply"'), "reader discussion must expose per-comment reply forms and reply controls");
assert.ok(html.includes('parentCommentId:form.dataset.commentReplyForm'), "reply submission must send the selected parent comment ID through the existing chapter comments API");
assert.ok(html.includes('state.commentsSort=event.target.value') && html.includes('renderReaderComments(data.comments)'), "discussion sorting must refresh the comment list without leaving the reader");
assert.ok(html.includes('const publishedChapters=state.chapters.filter((item)=>item.status==="published")') && html.includes('data-action="read-chapter"'), "chapter navigation must use the published chapter sequence");
assert.ok(html.includes('body.storyverse-app-shell .sv-reader-text') && html.includes('var(--sv-reader-font-size)') && html.includes('var(--sv-reader-line-height)'), "reader typography must respond to its preferences");
assert.ok(html.includes('body.storyverse-app-shell .sv-reader-settings') && html.includes('sv-reader-chapter-nav') && html.includes('sv-reader-comments'), "reader must use the shared dark frame with distinct paper, navigation, and community sections");
assert.ok(html.includes('prefers-reduced-motion: reduce') && html.includes('sv-reader-paper'), "reader theme transitions must respect reduced-motion preferences");


assert.ok(html.includes('librarySavedStories:[],libraryBookmarks:[],libraryTab:"overview",libraryQuery:""'), "Library must maintain separate saved-story, bookmark, tab, and search state");
assert.ok(html.includes('function renderLibrary(){') && html.includes('async function library(){'), "Library must expose a dedicated renderer and data loader");
assert.ok(html.includes('api("/me/library")') && html.includes('api("/me/reading-progress")') && html.includes('api("/me/bookmarks")') && html.includes('api("/me/reading-lists")'), "Library must use its existing four API sources");
assert.ok(html.includes('libraryTabButton("overview","Overview",history.length)') && html.includes('libraryTabButton("saved","Saved stories",saved.length)') && html.includes('libraryTabButton("lists","Reading lists",lists.length)') && html.includes('libraryTabButton("bookmarks","Bookmarks",bookmarks.length)') && html.includes('libraryTabButton("history","Reading history",history.length)'), "Library must provide the five requested sections");
assert.ok(html.includes('role="tablist" aria-label="Library sections"') && html.includes('role="tab" data-library-tab=') && html.includes('aria-selected="'), "Library tabs must announce their selected state accessibly");
assert.ok(html.includes('id="library-story-search"') && html.includes('state.libraryQuery=event.target.value') && html.includes('libraryStoryCard(story,index)'), "Saved-story search must filter local results");
assert.ok(html.includes('data-action="remove-saved-story"') && html.includes('api("/stories/"+id+"/library",{method:"DELETE"})'), "Saved stories must be removable through the existing library endpoint");
assert.ok(html.includes('data-action="continue-reading"') && html.includes('data-scroll-percent=') && html.includes('Number(item.scrollPercent||0)'), "Reading history must carry the exact saved chapter scroll position into Reader");
assert.ok(html.includes('data-action="remove-progress"') && html.includes('api("/me/reading-progress/"+id,{method:"DELETE"})'), "Reading history removal must use the existing progress API");
assert.ok(html.includes('data-action="open-bookmark"') && html.includes('data-action="remove-bookmark"'), "Bookmarked chapters must be openable and removable");
assert.ok(html.includes('id="reading-list-form"') && html.includes('data-action="delete-reading-list"') && html.includes('data-action="remove-list-story"'), "Reading lists must support creation, deletion, and story removal");
assert.ok(html.includes('data-action="reload-library"') && html.includes('Your library could not be loaded'), "Library loading errors must have a recovery action");
assert.ok(html.includes('body.storyverse-app-shell .sv-library-page') && html.includes('sv-library-stats') && html.includes('sv-library-tabs'), "Library visuals must be scoped to the shared dark shell");
assert.ok(html.includes('sv-library-reading-grid') && html.includes('sv-library-story-grid') && html.includes('sv-library-list-grid') && html.includes('sv-library-bookmark-stack'), "Library must have dedicated reading, saved story, reading list, and bookmark surfaces");
assert.ok(html.includes('@media(max-width:720px)') && html.includes('sv-library-create-list') && html.includes('sv-library-bookmark-card'), "Library must support responsive mobile layouts");
assert.ok(html.includes('prefers-reduced-motion:reduce') && html.includes('sv-library-loading'), "Library loading animation must respect reduced-motion preferences");


assert.ok(html.includes('writerAnalytics:null,writerEngagement:null,writerFilter:"all",writerQuery:""'), "Author Studio must track analytics, story filters, and search state");
assert.ok(html.includes('function renderAuthorStoryList()') && html.includes('function renderAuthorStudio()') && html.includes('async function write()'), "Author Studio must render a dedicated workspace and catalog");
assert.ok(html.includes('api("/me/stories")') && html.includes('api("/me/analytics")'), "Author Studio must continue to load stories and lifetime analytics from existing APIs");
assert.ok(html.includes('data-writer-filter="all"') && html.includes('data-writer-filter="draft"') && html.includes('data-writer-filter="published"') && html.includes('id="writer-story-search"'), "Author Studio must provide status filters and a story search");
assert.ok(html.includes('state.writerFilter=writerFilter.dataset.writerFilter') && html.includes('state.writerQuery=event.target.value') && html.includes('renderAuthorStoryList()'), "Author Studio filter and search controls must update the catalog");
assert.ok(html.includes('data-action="select-story"') && html.includes('data-action="new-story"') && html.includes('data-action="reload-author-studio"'), "Author Studio must preserve story selection, creation, and recovery actions");
assert.ok(html.includes('id="new-story-form"') && html.includes('name="title" required minlength="3" maxlength="120"') && html.includes('name="summary" required minlength="20" maxlength="1200"'), "New story creation must retain server validation requirements");
assert.ok(html.includes('id="story-form"') && html.includes('data-action="save-meta"') && html.includes('data-action="publish-story"'), "Story details must remain editable and publishable through existing actions");
assert.ok(html.includes('if(name==="publish-story"){await api("/stories/"+state.selectedStory.id+"/publish"') && html.includes("const readyToPublish=publishedCount>0"), "Story publishing must retain the existing endpoint and require at least one published chapter");
assert.ok(html.includes('data-action="new-chapter"') && html.includes('data-action="edit-chapter"') && html.includes('data-action="publish-chapter"'), "Author Studio must retain chapter creation, editing, and publishing actions");
assert.ok(server.includes('post("/stories/:storyId/unpublish"') && server.includes('post("/chapters/:chapterId/unpublish"'), "authors must be able to unpublish stories and chapters through dedicated authenticated routes");
assert.ok(server.includes('publishedCount=await chapters.countDocuments({storyId,status:"published"})'), "unpublishing a chapter must recalculate published chapter totals");
assert.ok(html.includes('data-action="unpublish-story"') && html.includes('data-action="unpublish-chapter"'), "Author Studio must expose story and chapter unpublish controls");
assert.ok(html.includes('confirmAction("Move story to drafts?"') && html.includes('confirmAction("Move chapter to drafts?"'), "unpublishing must require explicit confirmation");

assert.ok(html.includes('id="chapter-form"') && html.includes('name="content" required minlength="50" maxlength="80000"') && html.includes('writer-word-count') && html.includes('writer-character-count'), "Chapter editor must retain content limits and live word/character counts");
assert.ok(html.includes('api("/stories/"+state.selectedStory.id+"/chapters"') && html.includes('api("/chapters/"+id,{method:"PATCH"') && html.includes('api("/chapters/"+id+"/publish"'), "Chapter operations must continue to use existing endpoints");
assert.ok(html.includes('data-action="cancel-chapter-editor"') && html.includes('data-action="cancel-new-story"'), "Author editor must provide safe cancel/close navigation");
assert.ok(html.includes('body.storyverse-app-shell .sv-author-studio') && html.includes('sv-author-metrics') && html.includes('sv-author-workspace') && html.includes('sv-author-analytics'), "Author Studio must use the shared dark editorial app shell");
assert.ok(html.includes('sv-author-story-list') && html.includes('sv-author-chapter-list') && html.includes('sv-author-performance-list'), "Author Studio must separate the story catalog, chapter list, and analytics");
assert.ok(html.includes('@media(max-width:760px)') && html.includes('sv-author-chapter-row'), "Author Studio must adapt its workspace and chapter list to mobile screens");
assert.ok(html.includes('prefers-reduced-motion:reduce') && html.includes('sv-author-loading'), "Author Studio loading motion must respect reduced-motion preferences");


assert.ok(server.includes('get("/authors/discover"'), "social discovery must only return public writers with published work");
assert.ok(server.includes('get("/authors/:authorId/followers"') && server.includes('get("/authors/:authorId/following"'), "member profiles must expose follower and following lists");
assert.ok(server.includes('followingCount, isFollowing: Boolean(followed)'), "public author profiles must report following counts and the current viewer relationship");
assert.ok(server.includes('limit(60)') && server.includes('Cache-Control", "no-store"'), "social lists must be bounded and profile responses must not be cached");
assert.ok(html.includes('async function socialListView(id,kind)') && html.includes('data-action="open-follow-list"'), "profile follower and following counts must open the corresponding social lists");
assert.ok(html.includes('data-kind="followers"') && html.includes('data-kind="following"') && html.includes('data-action="author"'), "social lists must preserve author navigation for each listed member");
assert.ok(html.includes('data-action="follow-author"') && html.includes('aria-pressed="\'+String(Boolean(author.isFollowing))'), "public profile follow control must reflect the server-confirmed relationship");
assert.ok(html.includes('api("/authors/discover")') && html.includes("Discover writers"), "member profile must surface public writer discovery");
assert.ok(html.includes('id="profile-form"') && html.includes('id="password-form"') && html.includes('id="owner-claim-form"'), "profile redesign must preserve existing profile, password, and owner activation form contracts");
assert.ok(html.includes('api("/me/profile",{method:"PATCH"') && html.includes('api("/auth/change-password",{method:"POST"'), "profile editing and password changes must continue using existing API actions");
assert.ok(html.includes('async function notificationsView()') && html.includes('data-action="notification-filter"') && html.includes('data-filter="unread"'), "notifications must offer all activity and unread-only filters");
assert.ok(html.includes('data-actor-id="') && html.includes('button.dataset.actorId)return authorView(button.dataset.actorId)'), "follow notifications must navigate to the actor profile");
assert.ok(html.includes('state.notificationsFilter="all"') && html.includes('data-action="mark-all-read"'), "mark all as read must clear the unread filter and refresh the notification badge");
assert.ok(html.includes('body.storyverse-app-shell .sv-profile-hero') && html.includes('body.storyverse-app-shell .sv-social-person') && html.includes('body.storyverse-app-shell .sv-notification-row'), "Profile, Social Discovery, and Notifications styling must be scoped to the shared dark shell");
assert.ok(html.includes('sv-profile-stat-row') && html.includes('sv-profile-story-grid') && html.includes('sv-profile-workspace'), "profile surfaces must include social metrics, published work, and account management");
assert.ok(html.includes('sv-notification-toolbar') && html.includes('sv-notification-list') && html.includes('sv-notification-arrow'), "notifications must use a structured, accessible activity list");
assert.ok(html.includes('@media(max-width:720px)') && html.includes('sv-profile-workspace'), "profile and social surfaces must provide responsive mobile layouts");
assert.ok(html.includes('prefers-reduced-motion:reduce') && html.includes('sv-notification-arrow'), "social and notification motion must respect reduced-motion preferences");



// Phase 10: focused reading and practical writing tools.
assert.ok(html.includes('id="sv-reader-reading-meta"') && html.includes('chapterWords.toLocaleString()') && html.includes('chapterReadingMinutes'), "Reader must show chapter word count and estimated reading time");
assert.ok(html.includes('data-action="reader-focus"') && html.includes('aria-pressed="false"') && html.includes('is-focus-mode'), "Reader must provide an accessible focus mode that can be toggled");
assert.ok(html.includes('sv-reader-focus-toggle') && html.includes('.sv-reader.is-focus-mode .sv-reader-comments'), "Focus mode must visually reduce distractions while preserving the reading page");
assert.ok(html.includes('id="writer-reading-time"') && html.includes('Math.ceil((text?text.split(/\\s+/).length:0)/220)'), "Chapter editor must estimate reading time from live word count");
assert.ok(html.includes('form.addEventListener("keydown",(event)=>{if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="s")') && html.includes('form.requestSubmit()'), "Chapter editor must support the standard save keyboard shortcut");



// Phase 11: live community activity awareness.
assert.ok(html.includes('id="notification-count" role="status" aria-live="polite" aria-atomic="true"'), "Unread notification badge must announce count changes accessibly");
assert.ok(html.includes("let notificationCountInitialized=false;") && html.includes("async function refreshNotificationBadge({announce=false}={})"), "Notification polling must establish a baseline before announcing changes");
assert.ok(html.includes("nextCount>previousCount") && html.includes('document.visibilityState==="visible"') && html.includes('state.view!=="notifications"'), "New activity alerts must only announce increases while the page is visible and the inbox is not open");
assert.ok(html.includes('refreshNotificationBadge({announce:true})') && html.includes("60000"), "Signed-in users must receive periodic in-app activity checks");

// Phase 17: discovery freshness and resilient reader progress persistence.
assert.ok(server.includes('sortMode === "updated" ? { updatedAt: -1, publishedAt: -1 }'), "public discovery must support recently updated stories using persisted update timestamps");
assert.ok(html.includes('<option value="updated">Recently updated</option>') && html.includes('state.sort==="updated"?"Recently updated"'), "discovery must expose and accurately label the recently updated sort");
assert.ok(html.includes('window.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")void saveReadingPosition();}'), "reader progress must flush when the document is backgrounded, in addition to debounced scroll and pagehide saves");
assert.ok(html.includes('window.addEventListener("pagehide"') && html.includes('navigator.sendBeacon(API+"/me/reading-progress",body)'), "reader progress must retain the page-exit beacon fallback");

// Phase 18: accessible reader keyboard navigation.
assert.ok(html.includes('function setReaderFocusMode(force)') && html.includes('setReaderFocusMode();return;'), "focus mode click and keyboard controls must share one accessible state updater");
assert.ok(html.includes('function handleReaderKeyboardShortcut(event)') && html.includes('document.addEventListener("keydown",handleReaderKeyboardShortcut)'), "reader keyboard shortcuts must be registered through a dedicated handler");
assert.ok(html.includes('event.key!=="ArrowLeft"&&event.key!=="ArrowRight"') && html.includes('void readChapter(destination.id,0)'), "left and right arrow keys must navigate only to adjacent published chapters");
assert.ok(html.includes('event.key.toLowerCase()==="f"') && html.includes('setReaderFocusMode(false)'), "F must toggle focus mode and Escape must exit it");
assert.ok(html.includes('target.closest("input,textarea,select,button,a,[role=button]")') && html.includes('target.isContentEditable'), "keyboard shortcuts must not hijack typing or interactive controls");
assert.ok(html.includes('sv-reader-shortcut-hint') && html.includes('← / → Chapters · F Focus · Esc Exit'), "reader must provide visible shortcut guidance");

console.log("StoryVerse integration and inline client checks passed.");


// Phase 16: chapter auto-save and author-scoped revision persistence.
assert.ok(server.includes('storyverse_chapter_revisions') && server.includes('get("/chapters/:chapterId/revisions"') && server.includes('post("/chapters/:chapterId/revisions/:revisionId/restore"'), "chapter revision endpoints must be author-scoped");
assert.ok(server.includes("skip(20)") && server.includes("revisionCreated: changed"), "revision retention must be bounded and only snapshot changed content");
assert.ok(html.includes("chapter-save-status") && html.includes("setTimeout(saveDraft,900)") && html.includes("Unsaved changes") && html.includes("Saving…"), "existing chapter edits must auto-save with accessible state feedback");


// Phase 16 UI: the active (last-declared) chapter editor must own auto-save, preview, checklist and revision controls.
const activeEditor = html.slice(html.lastIndexOf("function chapterForm(chapter){"), html.indexOf("\nlet authSwitchTimer", html.lastIndexOf("function chapterForm(chapter){")));
assert.ok(activeEditor.includes("setTimeout(saveDraft,900)") && activeEditor.includes("chapter-save-status"), "active chapter editor must auto-save with status");
assert.ok(activeEditor.includes("preview-chapter") && activeEditor.includes("sv-chapter-preview") && html.includes("PRIVATE PREVIEW") && html.includes("body.split(/\\n{2,}/)"), "chapter preview must remain private and render current draft content");
assert.ok(activeEditor.includes("chapter-revisions") && activeEditor.includes("BEFORE YOU PUBLISH") && activeEditor.includes("sv-chapter-checklist"), "active chapter editor must expose revision history and publishing checklist");
assert.ok(html.includes('if(name==="restore-chapter-revision")') && html.includes('"/revisions/"+button.dataset.revisionId+"/restore"'), "revision restore action must be wired to the authenticated API");


// Phase 19: personalized reader-home recommendations.
const recommendationRoute = server.slice(server.indexOf('storyVerseApiRouter.get("/recommendations"'), server.indexOf('storyVerseApiRouter.get("/stories/:storyId"', server.indexOf('storyVerseApiRouter.get("/recommendations"')));
assert.ok(recommendationRoute.includes('readingProgress.find({ userId })') && recommendationRoute.includes('follows.find({ followerId: userId })'), "reader recommendations must use only the signed-in reader's history and followed authors");
assert.ok(recommendationRoute.includes('progressIds.includes(storyId) ? 3') && recommendationRoute.includes('savedIds.includes(storyId) ? 2 : 1'), "recent reading progress must carry more genre signal than saved stories and likes");
assert.ok(recommendationRoute.includes('authorId: { $in: followedAuthorIds }') && recommendationRoute.includes('sort({ updatedAt: -1, publishedAt: -1 })'), "recommendations must prioritize fresh published stories from followed authors");
assert.ok(recommendationRoute.includes('const basis = followedAuthorIds.length ? "followed_authors"') && recommendationRoute.includes('"community_popularity"'), "recommendation basis must distinguish reader signals from community fallback");
assert.ok(recommendationRoute.includes('slice(0, 12).map(dto)'), "reader recommendations must remain bounded to twelve published stories");
assert.ok(html.includes('rec.basis!=="community_popularity"') && html.includes('rec.basis==="followed_authors"'), "reader home must accurately explain followed-author and reading-interest recommendations");


// Phase 20: owner-scoped reading-list rename with normalized duplicate protection.
const renameRoute = server.slice(server.indexOf('storyVerseApiRouter.patch("/me/reading-lists/:listId"'), server.indexOf('storyVerseApiRouter.post("/me/reading-lists/:listId/stories"'));
assert.ok(renameRoute.includes('requireUser(req, res)') && renameRoute.includes('userId, nameLower: name.toLowerCase()'), "reading-list rename must be authenticated and scoped to the current owner");
assert.ok(renameRoute.includes('_id: { $ne: list["_id"] }') && renameRoute.includes('res.status(409)'), "reading-list rename must reject duplicate names without matching itself");
assert.ok(renameRoute.includes('clean(req.body?.name, 40)') && renameRoute.includes('name.length < 2'), "reading-list rename must enforce the same bounded name validation as creation");
assert.ok(html.includes('data-action="rename-reading-list"') && html.includes('data-list-rename=') && html.includes('method:"PATCH"'), "library UI must expose an inline, accessible rename workflow");
assert.ok(html.includes('editingListId:null') && html.includes('cancel-rename-list'), "rename UI must support cancel and reset its edit state");



// Phase 22: separate public guest landing from authenticated Discovery dashboard.
const discoverFunction = htmlSource.slice(htmlSource.indexOf("async function discover(){"), htmlSource.indexOf("\nasync function openStory"));
assert.ok(discoverFunction.includes("// BEGIN GUEST LANDING") && discoverFunction.includes("// END GUEST LANDING"), "Discover must have an explicit guest landing branch");
const guestLanding = discoverFunction.slice(discoverFunction.indexOf("// BEGIN GUEST LANDING"), discoverFunction.indexOf("// END GUEST LANDING"));
for (const dashboardOnly of ["THE STORY COLLECTION", "Find your next favorite.", 'id="genres"', 'id="story-grid"', 'api("/genres")', 'api("/stories?']) {
  assert.ok(!guestLanding.includes(dashboardOnly), "guest landing must not render or request dashboard content: " + dashboardOnly);
}
assert.ok(guestLanding.includes('data-mode="register"') && guestLanding.includes('data-mode="login"'), "guest landing must provide direct create-account and sign-in actions");
assert.ok(discoverFunction.indexOf("// END GUEST LANDING") < discoverFunction.indexOf('api("/genres")'), "guest return must happen before Discovery API calls");
assert.ok(htmlSource.includes('classList.toggle("storyverse-guest",!state.user'), "the shell must expose a signed-out state for navigation visibility");
assert.ok(htmlSource.includes('#sv-mobile-tabbar [data-view=\\"library\\"]') && htmlSource.includes('#sv-mobile-tabbar [data-view=\\"write\\"]'), "guest mobile navigation must hide member-only Library and Writer tabs");
assert.ok(redesignStyles.includes("body.storyverse-guest #main-nav .sv-nav-group") && redesignStyles.includes("body.storyverse-guest .top-tools .search"), "guest navigation must not expose member dashboard menus or search");

// Phase 21: mobile-first primary navigation and safe-area handling.
assert.ok(html.includes('viewport-fit=cover'), "mobile viewport must expose device safe areas without disabling zoom");
assert.ok(html.includes('id="sv-mobile-tabbar"') && html.includes('aria-label="Primary mobile navigation"'), "the mobile primary navigation must be present and named accessibly");
for (const view of ["discover","library","write","notifications","profile"]) {
  assert.ok(html.includes('class="sv-mobile-tab') && html.includes('data-view="'+view+'"'), "mobile navigation must include the "+view+" destination");
}
assert.ok(html.includes('id="sv-mobile-sign-in"') && html.includes('$("#sv-mobile-sign-in").addEventListener("click",()=>auth("login"))'), "signed-out mobile readers must have a direct sign-in entry");
assert.ok(html.includes('$("#sv-mobile-notifications").classList.toggle("hidden",!state.user)') && html.includes('$("#sv-mobile-profile").classList.toggle("hidden",!state.user)'), "account-only mobile destinations must stay hidden while signed out");
assert.ok(html.includes('$("#sv-mobile-unread-count")') && html.includes('mobileBadge.textContent=unread'), "mobile navigation must reflect the current unread notification count");
assert.ok(html.includes('.sv-mobile-tab[data-view]') && html.includes('b.setAttribute("aria-current","page")'), "mobile navigation must synchronize its active destination and accessibility state");
assert.ok(html.includes('$("#main-nav").classList.remove("open");$("#mobile-menu").setAttribute("aria-expanded","false");if(state.view==="reader")'), "selecting a mobile destination must dismiss the overflow menu and preserve reader progress");
assert.ok(designSystem.includes('env(safe-area-inset-top)') && designSystem.includes('env(safe-area-inset-bottom)'), "mobile layout must respect top and bottom device safe areas");
assert.ok(designSystem.includes('min-height:48px') && designSystem.includes('.sv-mobile-tab:focus-visible'), "mobile navigation targets must be comfortably tappable and keyboard accessible");
assert.ok(designSystem.includes('body.standalone-auth .sv-mobile-tabbar{display:none!important}') && designSystem.includes('prefers-reduced-motion:reduce'), "mobile app navigation must not leak onto standalone auth pages or ignore reduced motion");


// Phase 23: cinematic guest landing visual direction.
assert.ok(redesignStyles.includes("body.storyverse-guest .sv-guest-hero::before") && redesignStyles.includes("body.storyverse-guest .sv-guest-hero::after"), "guest hero must have layered cinematic library lighting and bookshelf detail");
assert.ok(redesignStyles.includes("body.storyverse-guest .top-tools #create-account-open") && redesignStyles.includes("body.storyverse-guest .top-tools #auth-open"), "guest header must present clear account actions");
assert.ok(redesignStyles.includes("body.storyverse-guest .sv-guest-hero .sv-book-cover-layer") && redesignStyles.includes("body.storyverse-guest .sv-guest-hero .sv-book-page"), "guest book artwork must use the warm gold cover and paper palette");
assert.ok(redesignStyles.includes("@media(max-width:720px)") && redesignStyles.includes("body.storyverse-guest .sv-guest-hero .sv-book-stage"), "cinematic guest landing must keep the book visual responsive on mobile");
assert.ok(redesignStyles.includes("body.storyverse-guest .sv-mobile-tabbar { display:none!important; }"), "the guest landing must not show member mobile dashboard navigation");
