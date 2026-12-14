import type { BotConfig } from "./config";
import {
  ACTIVITY_REPLY_KEYS,
  buildActivityReplyEditorLocale,
  getGroupActivityReplyTemplate,
  normalizeActivityReplyTemplate,
  renderActivityReplyTemplate,
  renderSettledActivityReplyTemplate,
  type ActivityReplyEditorLocale,
} from "./activity-reply-messages";
import {
  getBotReplyTemplate,
  normalizeBotReplyTemplate,
  type BotReplyMessageKey,
} from "./bot-reply-messages";
import { activityLabel, getLocale, type ActivitySummary } from "./locales";
import type {
  ActivityKind,
  ActiveActivity,
  ActivityLimits,
  ActivityCountLimits,
  BotState,
  Locale,
  UserProfile,
  MiniAppGroupAccess,
  GroupWarning,
  AuditLogEntry,
  ReplyKeyboardEmojiKey,
  ReplyKeyboardEmojiIds,
} from "./types";
import type { BotStore } from "./store/types";

const normalizeActivityName = (value: unknown): string => {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 32);
};

const escapeActivityHtml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const buildLastAllowedCountWarning = (
  locale: Locale,
  activity: string,
): string => {
  const safeActivity = escapeActivityHtml(activity);
  if (locale === "mm") {
    return `⚠️ <b>သတိပေးချက်:</b> <code>ဤ activity ပြီးဆုံးပါက ယနေ့ ${safeActivity} အသုံးပြုမှုသည် အများဆုံးခွင့်ပြုထားသည့် အကြိမ်ရေသို့ ရောက်ရှိသွားပါမည်။ ကျေးဇူးပြု၍ သတိပြုပါ။</code>`;
  }
  if (locale === "zh") {
    return `⚠️ <b>警告：</b><code>本次活动结束后，您今天的${safeActivity}次数将达到上限。请注意！</code>`;
  }
  return `⚠️ <b>Warning:</b> <code>After this activity, your number of ${safeActivity} today will reach the upper limit. Please pay attention!</code>`;
};

const addLastAllowedCountWarning = (
  message: string,
  locale: Locale,
  warning: string,
): string => {
  const preferredMarkers =
    locale === "mm"
      ? ["<b>အကြံပြုချက်:</b>", "အကြံပြုချက်:", "<b>ထိုင်ခုံသို့ပြန်ရန်:</b>", "ထိုင်ခုံသို့ပြန်ရန်:"]
      : locale === "zh"
        ? ["<b>提示：</b>", "提示：", "<b>回座：</b>", "回座："]
        : ["<b>Tip:</b>", "Tip:", "<b>Back to Seat:</b>", "Back to Seat:"];
  const fallbackMarkers = [
    "<b>Tip:</b>", "Tip:", "<b>提示：</b>", "提示：", "<b>အကြံပြုချက်:</b>", "အကြံပြုချက်:",
    "<b>Back to Seat:</b>", "Back to Seat:", "<b>回座：</b>", "回座：",
    "<b>ထိုင်ခုံသို့ပြန်ရန်:</b>", "ထိုင်ခုံသို့ပြန်ရန်:",
  ];
  const indexes = [...preferredMarkers, ...fallbackMarkers]
    .map((marker) => message.indexOf(marker))
    .filter((index) => index >= 0);
  const insertAt = indexes.length ? Math.min(...indexes) : message.length;
  const prefix = message.slice(0, insertAt);
  const suffix = message.slice(insertAt);
  const dividerCandidates = [
    "<code>--------------------</code>",
    "<code>------------------------</code>",
  ];
  const lastDivider = dividerCandidates
    .map((divider) => ({ divider, index: prefix.lastIndexOf(divider) }))
    .filter((item) => item.index >= 0)
    .sort((a, b) => b.index - a.index)[0];

  if (
    lastDivider &&
    prefix.slice(lastDivider.index + lastDivider.divider.length).trim() === ""
  ) {
    const beforeDivider = prefix.slice(0, lastDivider.index);
    return `${beforeDivider}${lastDivider.divider}\n${warning}\n${lastDivider.divider}${suffix ? `\n${suffix}` : ""}`;
  }

  const divider = "<code>--------------------</code>";
  return `${prefix.trimEnd()}\n${divider}\n${warning}\n${divider}${suffix ? `\n${suffix}` : ""}`;
};

const activityLabelForState = (
  state: BotState,
  chatId: number,
  kind: ActivityKind,
  locale: Locale,
): string =>
  activityLabel(
    kind,
    locale,
    state.groupActivityNames?.[String(chatId)],
  );

const trackedActivities: ActivityKind[] = ["eat", "wc", "smoke", "wcd"];
const DEFAULT_ACTIVITY_COUNT_LIMITS: ActivityCountLimits = {
  eat: Number.POSITIVE_INFINITY,
  wc: 7,
  smoke: 7,
  wcd: 2,
};
const REMINDER_GRACE_MS = 45_000;
const REMINDER_CLAIM_LEASE_MS = 60_000;

const userKey = (chatId: number, userId: number) => `${chatId}:${userId}`;

export type ActivityReminderClaim = {
  activity: ActiveActivity;
  locale: Locale;
  claimedAt: string;
};

const createId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

const localDateKey = (date: Date, timeZone: string): string => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );
  return `${values["year"]}-${values["month"]}-${values["day"]}`;
};

const formatDateTime = (date: Date, timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone,
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  })
    .format(date)
    .replace(",", "");

const formatWarningDateTime = (date: Date, timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone,
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);

const formatDuration = (seconds: number) => {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainder = safeSeconds % 60;
  return [hours, minutes, remainder]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
};

const formatChineseDuration = (totalSeconds: number): string => {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return hours > 0
    ? `${pad(hours)} 小时 ${pad(minutes)} 分钟 ${pad(seconds)} 秒`
    : `${pad(minutes)} 分钟 ${pad(seconds)} 秒`;
};

const formatBurmeseDuration = (totalSeconds: number): string => {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return hours > 0
    ? `${pad(hours)} နာရီ ${pad(minutes)} မိနစ် ${pad(seconds)} စက္ကန့်`
    : `${pad(minutes)} မိနစ် ${pad(seconds)} စက္ကန့်`;
};

const formatLocalizedDuration = (locale: Locale, seconds: number): string => {
  if (locale === "en") return formatDuration(seconds);
  if (locale === "mm") return formatBurmeseDuration(seconds);
  return formatChineseDuration(seconds);
};

const getTimeoutSeconds = (durationSeconds: number, limitMinutes: number): number =>
  Math.max(0, Math.floor(durationSeconds - limitMinutes * 60));

const ensureProfile = (
  state: BotState,
  profile: Omit<UserProfile, "createdAt" | "updatedAt">,
  now: string,
) => {
  const key = userKey(profile.chatId, profile.userId);
  const existing = state.users[key];
  state.users[key] = {
    ...profile,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
  return state.users[key];
};

const buildSettlementResponse = (
  state: BotState,
  record: BotState["records"][number],
  active: ActiveActivity,
  locale: Locale,
  text: ReturnType<typeof getLocale>,
  timeZone: string,
): string => {
  const dayKey = localDateKey(
    new Date(record.endedAt),
    timeZone,
  );
  const matchingRecords = state.records.filter(
    (item) =>
      item.chatId === record.chatId &&
      item.userId === record.userId &&
      localDateKey(new Date(item.endedAt), timeZone) === dayKey,
  );
  const activitySummary = matchingRecords
    .filter((item) => item.kind === active.kind)
    .reduce<ActivitySummary>(
      (summary, item) => ({
        count: summary.count + 1,
        seconds: summary.seconds + item.elapsedSeconds,
      }),
      { count: 0, seconds: 0 },
    );
  const totalSeconds = matchingRecords.reduce(
    (total, item) => total + item.elapsedSeconds,
    0,
  );
  const todayCounts = trackedActivities.reduce(
    (counts, kind) => {
      counts[kind] = matchingRecords.filter(
        (item) => item.kind === kind,
      ).length;
      return counts;
    },
    {
      eat: 0,
      wc: 0,
      smoke: 0,
      wcd: 0,
    } as Record<ActivityKind, number>,
  );

  const defaultMessage = text.settled(
    record.displayName,
    record.userId,
    activityLabelForState(state, record.chatId, record.kind, locale),
    formatDateTime(new Date(record.startedAt), timeZone),
    record.elapsedSeconds,
    active.limitMinutes,
    activitySummary.seconds,
    totalSeconds,
    todayCounts,
  );
  const customTemplate = getGroupActivityReplyTemplate(
    state.groupActivityReplyMessages,
    record.chatId,
    locale,
    "settled",
  );

  const values = {
    user_name: record.displayName,
    user_id: record.userId,
    activity: activityLabelForState(state, record.chatId, record.kind, locale),
    start_time: formatDateTime(new Date(record.startedAt), timeZone),
    duration: formatLocalizedDuration(locale, record.elapsedSeconds),
    limit_minutes: active.limitMinutes,
    today_activity_time: formatLocalizedDuration(locale, activitySummary.seconds),
    today_total_time: formatLocalizedDuration(locale, totalSeconds),
    today_eat_count: todayCounts.eat,
    today_wc_count: todayCounts.wc,
    today_smoke_count: todayCounts.smoke,
    today_wcd_count: todayCounts.wcd,
    timeout_duration:
      getTimeoutSeconds(record.elapsedSeconds, active.limitMinutes) > 0
        ? formatLocalizedDuration(locale, getTimeoutSeconds(record.elapsedSeconds, active.limitMinutes))
        : "",
  };
  if (customTemplate) return renderSettledActivityReplyTemplate(customTemplate, values);
  const globalTemplate = getBotReplyTemplate(state.botReplyMessages, locale, "settled");
  return globalTemplate ? renderSettledActivityReplyTemplate(globalTemplate, values) : defaultMessage;
};

export class AttendanceService {
  constructor(
    private readonly store: BotStore,
    private readonly config: BotConfig,
  ) {}

  async createAuditLog(entry: AuditLogEntry): Promise<void> {
    await this.store.createAuditLog(entry);
  }

  async deleteAuditLogsBefore(cutoff: Date): Promise<number> {
    return this.store.deleteAuditLogsBefore(cutoff);
  }

  async listAuditLogs(options: { search?: string; action?: string; page: number; pageSize: number }) {
    return this.store.listAuditLogs(options);
  }

  getHistoryRetentionDays(): number {
    return this.config.historyRetentionDays;
  }

  async getStorageHealth() {
    const stats = await this.store.getStorageStats();
    if (!stats) return undefined;
    const limitBytes = this.config.mongodbStorageLimitMb * 1024 * 1024;
    const usagePercent = limitBytes > 0 ? (stats.storageBytes / limitBytes) * 100 : 0;
    const status = usagePercent >= this.config.mongodbStorageCriticalPercent
      ? "critical"
      : usagePercent >= this.config.mongodbStorageWarnPercent
        ? "warning"
        : "healthy";
    return {
      ...stats,
      limitBytes,
      limitMb: this.config.mongodbStorageLimitMb,
      usagePercent: Math.round(usagePercent * 100) / 100,
      status,
      warnPercent: this.config.mongodbStorageWarnPercent,
      criticalPercent: this.config.mongodbStorageCriticalPercent,
      emergencyRetentionDays: this.config.mongodbEmergencyRetentionDays,
    } as const;
  }

  async enforceStorageProtection() {
    const health = await this.getStorageHealth();
    if (!health || health.status === "healthy") return { health, cleanup: undefined };
    const days = health.status === "critical"
      ? this.config.mongodbEmergencyRetentionDays
      : Math.max(this.config.mongodbEmergencyRetentionDays, Math.floor(this.config.historyRetentionDays / 2));
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const cleanup = await this.pruneHistoryBefore(cutoff);
    return { health, cleanup: { ...cleanup, retentionDays: days } };
  }

  async pruneHistoryBefore(cutoff: Date): Promise<{ records: number; warnings: number; pendingConnects: number }> {
    let removedRecords = 0;
    let removedWarnings = 0;
    let removedPendingConnects = 0;

    await this.store.update((state) => {
      const beforeRecords = state.records.length;
      state.records = state.records.filter((record) => {
        const endedAt = new Date(record.endedAt).getTime();
        return !Number.isFinite(endedAt) || endedAt >= cutoff.getTime();
      });
      removedRecords = beforeRecords - state.records.length;

      if (state.groupWarnings) {
        for (const [chatId, warnings] of Object.entries(state.groupWarnings)) {
          const kept = warnings.filter((warning) => {
            const createdAt = new Date(warning.createdAt).getTime();
            return !Number.isFinite(createdAt) || createdAt >= cutoff.getTime();
          });
          removedWarnings += warnings.length - kept.length;
          if (kept.length) state.groupWarnings[chatId] = kept;
          else delete state.groupWarnings[chatId];
        }
      }

      if (state.pendingConnects) {
        const pendingCutoff = Date.now() - 24 * 60 * 60 * 1000;
        for (const [key, pending] of Object.entries(state.pendingConnects)) {
          const requestedAt = new Date(pending.requestedAt).getTime();
          if (Number.isFinite(requestedAt) && requestedAt < pendingCutoff) {
            delete state.pendingConnects[key];
            removedPendingConnects += 1;
          }
        }
      }
    });

    return { records: removedRecords, warnings: removedWarnings, pendingConnects: removedPendingConnects };
  }


  async getMiniAppGroupAccess(userId: number, groupId: number) {
    return this.store.getMiniAppGroupAccess(userId, groupId);
  }

  async cacheMiniAppGroupAccess(
    userId: number,
    groupId: number,
    role: MiniAppGroupAccess["role"],
  ) {
    return this.store.cacheMiniAppGroupAccess(userId, groupId, role);
  }

  async clearMiniAppGroupAccess(userId: number, groupId: number): Promise<void> {
    await this.store.clearMiniAppGroupAccess(userId, groupId);
  }

  async setLocale(
    profile: Omit<UserProfile, "createdAt" | "updatedAt">,
    locale: Locale,
  ) {
    await this.store.update((state) => {
      const now = new Date().toISOString();
      ensureProfile(state, { ...profile, locale }, now);
    });
  }

  async getLocale(chatId: number, userId: number): Promise<Locale> {
    const state = await this.store.load();
    return state.users[userKey(chatId, userId)]?.locale || "en";
  }

  async getUserInteractionSettings(
    chatId: number,
    userId: number,
  ): Promise<{
    locale: Locale;
    activityNames: Partial<Record<ActivityKind, string>>;
  }> {
    const state = await this.store.load();
    return {
      locale: state.users[userKey(chatId, userId)]?.locale || "en",
      activityNames: structuredClone(
        state.groupActivityNames?.[String(chatId)] || {},
      ),
    };
  }

  async getBotReplyMessages(locale: Locale): Promise<Partial<Record<BotReplyMessageKey, string>>> {
    const state = await this.store.load();
    return structuredClone(state.botReplyMessages?.[locale] || {});
  }

  async getBotReplyTemplate(locale: Locale, key: BotReplyMessageKey): Promise<string | undefined> {
    const state = await this.store.load();
    return getBotReplyTemplate(state.botReplyMessages, locale, key);
  }

  async setBotReplyTemplate(
    locale: Locale,
    key: BotReplyMessageKey,
    value?: string,
  ): Promise<Partial<Record<BotReplyMessageKey, string>>> {
    const normalized = value === undefined ? undefined : normalizeBotReplyTemplate(key, value);
    await this.store.update((state) => {
      const next = { ...(state.botReplyMessages?.[locale] || {}) };
      if (normalized) next[key] = normalized;
      else delete next[key];
      state.botReplyMessages = state.botReplyMessages || {};
      if (Object.keys(next).length) state.botReplyMessages[locale] = next;
      else {
        delete state.botReplyMessages[locale];
        if (!Object.keys(state.botReplyMessages).length) delete state.botReplyMessages;
      }
    });
    return this.getBotReplyMessages(locale);
  }

  async clearBotReplyTemplates(locale: Locale): Promise<void> {
    await this.store.update((state) => {
      if (!state.botReplyMessages) return;
      delete state.botReplyMessages[locale];
      if (!Object.keys(state.botReplyMessages).length) delete state.botReplyMessages;
    });
  }

  async renderBotReplyMessage(
    locale: Locale,
    key: BotReplyMessageKey,
    defaultMessage: string,
    values: Record<string, string | number> = {},
  ): Promise<string> {
    const template = await this.getBotReplyTemplate(locale, key);
    return template ? renderActivityReplyTemplate(template, values) : defaultMessage;
  }

  async getReplyKeyboardEmojiIds(): Promise<ReplyKeyboardEmojiIds> {
    const state = await this.store.load();
    return structuredClone(state.replyKeyboardEmojiIds || {});
  }

  async setReplyKeyboardEmojiId(key: ReplyKeyboardEmojiKey, customEmojiId?: string): Promise<ReplyKeyboardEmojiIds> {
    await this.store.update((state) => {
      const next = { ...(state.replyKeyboardEmojiIds || {}) };
      if (customEmojiId) next[key] = customEmojiId;
      else delete next[key];
      state.replyKeyboardEmojiIds = next;
    });
    return this.getReplyKeyboardEmojiIds();
  }

  async clearReplyKeyboardEmojiIds(): Promise<ReplyKeyboardEmojiIds> {
    await this.store.update((state) => { state.replyKeyboardEmojiIds = {}; });
    return {};
  }

  async workCheckIn(
    profile: Omit<UserProfile, "createdAt" | "updatedAt">,
  ): Promise<string> {
    const now = new Date();
    const key = userKey(profile.chatId, profile.userId);
    const state = await this.store.load();
    const locale = state.users[key]?.locale || profile.locale;
    const text = getLocale(locale);
    const checkedAt = new Intl.DateTimeFormat("en-GB", {
      timeZone: this.config.timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(now).replace(",", " ");
    return this.renderBotReplyMessage(
      locale,
      "workCheckIn",
      text.workCheckIn(profile.displayName, profile.userId, checkedAt),
      { user_name: profile.displayName, user_id: profile.userId, checked_at: checkedAt },
    );
  }

  async startActivity(
    profile: Omit<UserProfile, "createdAt" | "updatedAt">,
    kind: ActivityKind,
  ) {
    const now = new Date();
    const key = userKey(profile.chatId, profile.userId);

    await this.store.update((state) => {
      ensureProfile(state, profile, now.toISOString());
    });

    const state = await this.store.load();
    const locale = state.users[key]?.locale || profile.locale;
    const text = getLocale(locale);
    const active = await this.store.getActiveActivity(
      profile.chatId,
      profile.userId,
    );

    if (active) {
      const values = {
        user_name: profile.displayName,
        user_id: profile.userId,
        activity: activityLabelForState(state, profile.chatId, active.kind, locale),
      };
      const customTemplate = getGroupActivityReplyTemplate(
        state.groupActivityReplyMessages,
        profile.chatId,
        locale,
        "alreadyActive",
      );
      if (customTemplate) return renderActivityReplyTemplate(customTemplate, values);
      return this.renderBotReplyMessage(
        locale,
        "alreadyActive",
        text.alreadyActive(profile.displayName, profile.userId, values.activity),
        values,
      );
    }

    const dayKey = localDateKey(now, this.config.timeZone);
    const todayCount = state.records.filter(
      (record) =>
        record.chatId === profile.chatId &&
        record.userId === profile.userId &&
        record.kind === kind &&
        localDateKey(new Date(record.endedAt), this.config.timeZone) === dayKey,
    ).length;
    const countLimit =
      state.groupActivityCountLimits?.[String(profile.chatId)]?.[kind] ??
      state.activityCountLimits?.[kind] ??
      DEFAULT_ACTIVITY_COUNT_LIMITS[kind];

    if (countLimit !== undefined && todayCount >= countLimit) {
      const customTemplate = getGroupActivityReplyTemplate(
        state.groupActivityReplyMessages,
        profile.chatId,
        locale,
        "dailyCountLimitReached",
      );
      const values = {
        user_name: profile.displayName,
        user_id: profile.userId,
        activity: activityLabelForState(state, profile.chatId, kind, locale),
        count_limit: countLimit,
      };
      if (customTemplate) return renderActivityReplyTemplate(customTemplate, values);
      return this.renderBotReplyMessage(
        locale,
        "dailyCountLimitReached",
        text.dailyCountLimitReached(profile.displayName, profile.userId, values.activity, countLimit),
        values,
      );
    }

    const limitMinutes =
      state.groupActivityLimits?.[String(profile.chatId)]?.[kind] ??
      state.activityLimits?.[kind] ??
      this.config.activityLimits[kind];

    const activity: ActiveActivity = {
      id: createId(),
      chatId: profile.chatId,
      userId: profile.userId,
      displayName: profile.displayName,
      kind,
      startedAt: now.toISOString(),
      limitMinutes,
    };

    const created = await this.store.createActiveActivity(activity);
    if (!created) {
      const concurrentActive = await this.store.getActiveActivity(
        profile.chatId,
        profile.userId,
      );
      const activityName = concurrentActive
        ? activityLabelForState(state, profile.chatId, concurrentActive.kind, locale)
        : activityLabelForState(state, profile.chatId, kind, locale);
      return this.renderBotReplyMessage(
        locale,
        "alreadyActive",
        text.alreadyActive(profile.displayName, profile.userId, activityName),
        { user_name: profile.displayName, user_id: profile.userId, activity: activityName },
      );
    }

    const startedTime = formatDateTime(now, this.config.timeZone);
    const activityName = activityLabelForState(state, profile.chatId, kind, locale);
    const customTemplate = getGroupActivityReplyTemplate(
      state.groupActivityReplyMessages,
      profile.chatId,
      locale,
      "started",
    );
    const values = {
      user_name: profile.displayName,
      user_id: profile.userId,
      activity: activityName,
      time: startedTime,
      count: todayCount + 1,
      limit_minutes: limitMinutes,
    };
    const isLastAllowedOccurrence =
      (kind === "wc" || kind === "smoke" || kind === "wcd") &&
      Number.isFinite(countLimit) &&
      todayCount + 1 === countLimit;
    const finalCountWarning = isLastAllowedOccurrence
      ? buildLastAllowedCountWarning(locale, activityName)
      : undefined;

    if (customTemplate) {
      const response = renderActivityReplyTemplate(customTemplate, values);
      return finalCountWarning
        ? addLastAllowedCountWarning(response, locale, finalCountWarning)
        : response;
    }

    const response = await this.renderBotReplyMessage(
      locale,
      "started",
      text.started(profile.displayName, profile.userId, activityName, startedTime, todayCount + 1, limitMinutes),
      values,
    );
    return finalCountWarning
      ? addLastAllowedCountWarning(response, locale, finalCountWarning)
      : response;
  }

  async settle(
    profile: Omit<UserProfile, "createdAt" | "updatedAt">,
    settledBy: "back" | "offwork" = "back",
  ): Promise<{
    response: string;
    timeoutNotification?: string;
    notificationChatId?: number;
    pendingActivityId?: string;
  }> {
    const now = new Date();
    const key = userKey(profile.chatId, profile.userId);
    const state = await this.store.load();
    const locale = state.users[key]?.locale || profile.locale;
    const text = getLocale(locale);
    const active = await this.store.getActiveActivity(
      profile.chatId,
      profile.userId,
    );

    if (!active) {
      const shiftEndTime = formatDateTime(now, this.config.timeZone);
      const defaultResponse =
        settledBy === "offwork"
          ? text.shiftEnded(shiftEndTime)
          : text.noActive(profile.displayName, profile.userId);
      const customTemplate =
        settledBy === "back"
          ? getGroupActivityReplyTemplate(
              state.groupActivityReplyMessages,
              profile.chatId,
              locale,
              "noActive",
            )
          : undefined;

      const values = settledBy === "offwork"
        ? { time: shiftEndTime }
        : { user_name: profile.displayName, user_id: profile.userId };
      const globalKey: BotReplyMessageKey = settledBy === "offwork" ? "shiftEnded" : "noActive";
      return {
        response: customTemplate && settledBy === "back"
          ? renderActivityReplyTemplate(customTemplate, values)
          : await this.renderBotReplyMessage(locale, globalKey, defaultResponse, values),
      };
    }

    const existingRecord = state.records.find(
      (record) => record.id === active.id,
    );
    const warningKey = String(profile.chatId);
    const existingWarning = state.groupWarnings?.[warningKey]?.find(
      (warning) => warning.id === active.id,
    );

    // A completed record plus no warning means the previous settlement already
    // finished and only temporary cleanup was interrupted by a restart.
    if (existingRecord && !existingWarning) {
      await this.store.deleteActiveActivity(
        profile.chatId,
        profile.userId,
        active.id,
      );
      return {
        response: buildSettlementResponse(
          state,
          existingRecord,
          active,
          locale,
          text,
          this.config.timeZone,
        ),
      };
    }

    // A completed record with a warning means warning delivery was the only
    // step left when the process stopped. Reuse the original warning message.
    if (existingRecord && existingWarning) {
      const notificationChatId =
        state.connectedGroups?.[String(profile.chatId)]?.targetChatId;
      if (notificationChatId) {
        return {
          response: buildSettlementResponse(
            state,
            existingRecord,
            active,
            locale,
            text,
            this.config.timeZone,
          ),
          timeoutNotification: existingWarning.message,
          notificationChatId,
          pendingActivityId: active.id,
        };
      }

      await this.store.deleteActiveActivity(
        profile.chatId,
        profile.userId,
        active.id,
      );
      return {
        response: buildSettlementResponse(
          state,
          existingRecord,
          active,
          locale,
          text,
          this.config.timeZone,
        ),
      };
    }

    const elapsedSeconds = Math.max(
      0,
      Math.floor(
        (now.getTime() - new Date(active.startedAt).getTime()) / 1000,
      ),
    );
    const timeoutSeconds = Math.max(
      0,
      Math.floor(elapsedSeconds - active.limitMinutes * 60),
    );
    const isTimeout = settledBy === "back" && timeoutSeconds > 0;
    const connection = isTimeout
      ? state.connectedGroups?.[String(profile.chatId)]
      : undefined;

    let response = "";
    let timeoutNotification: string | undefined;
    let notificationChatId: number | undefined;

    await this.store.update((nextState) => {
      ensureProfile(nextState, profile, now.toISOString());

      const record = {
        id: active.id,
        chatId: active.chatId,
        userId: active.userId,
        displayName: active.displayName,
        kind: active.kind,
        startedAt: active.startedAt,
        endedAt: now.toISOString(),
        elapsedSeconds,
        settledBy,
      } as BotState["records"][number];
      nextState.records.push(record);

      let warning: GroupWarning | undefined;
      if (isTimeout) {
        nextState.groupWarnings = nextState.groupWarnings || {};
        const warnings = nextState.groupWarnings[warningKey] || [];
        const activityName = activityLabelForState(nextState, profile.chatId, active.kind, locale);
        const warningTime = formatWarningDateTime(now, this.config.timeZone);
        const customTemplate = getGroupActivityReplyTemplate(
          nextState.groupActivityReplyMessages,
          profile.chatId,
          locale,
          "groupTimeoutNotification",
        );
        const templateValues = {
          group_name: connection?.targetGroupName || "Group",
          group_id: connection?.sourceChatId || profile.chatId,
          username: connection?.sourceUsername || "",
          user_name: active.displayName,
          user_id: active.userId,
          activity: activityName,
          timeout_duration: formatLocalizedDuration(locale, timeoutSeconds),
          warning_time: warningTime,
        };
        const defaultMessage = connection
          ? getLocale(locale).groupTimeoutNotification(
              connection.targetGroupName,
              connection.sourceChatId,
              connection.sourceUsername,
              active.displayName,
              active.userId,
              activityName,
              timeoutSeconds,
              warningTime,
            )
          : getLocale(locale).groupTimeoutNotification(
              "Group",
              profile.chatId,
              undefined,
              active.displayName,
              active.userId,
              activityName,
              timeoutSeconds,
              warningTime,
            );
        const globalTemplate = getBotReplyTemplate(
          nextState.botReplyMessages,
          locale,
          "groupTimeoutNotification",
        );
        const message = customTemplate
          ? renderActivityReplyTemplate(customTemplate, templateValues)
          : globalTemplate
            ? renderActivityReplyTemplate(globalTemplate, templateValues)
            : defaultMessage;

        warning = {
          id: active.id,
          chatId: profile.chatId,
          userId: active.userId,
          displayName: active.displayName,
          kind: active.kind,
          message,
          timeoutSeconds,
          createdAt: now.toISOString(),
        };
        warnings.push(warning);
        nextState.groupWarnings[warningKey] = warnings.slice(-50);
      }

      response = buildSettlementResponse(
        nextState,
        record,
        active,
        locale,
        text,
        this.config.timeZone,
      );

      if (isTimeout && warning) {
        timeoutNotification = warning.message;
        notificationChatId = connection?.targetChatId;
      }
    });

    if (isTimeout && notificationChatId) {
      return {
        response,
        timeoutNotification,
        notificationChatId,
        pendingActivityId: active.id,
      };
    }

    await this.store.deleteActiveActivity(
      profile.chatId,
      profile.userId,
      active.id,
    );
    return { response };
  }

  async completePendingActivity(
    chatId: number,
    userId: number,
    activityId: string,
  ): Promise<void> {
    await this.store.deleteActiveActivity(chatId, userId, activityId);
  }

  async offWork(profile: Omit<UserProfile, "createdAt" | "updatedAt">) {
    return this.settle(profile, "offwork");
  }

  async recordManagedGroup(
    chatId: number,
    title: string,
    username?: string,
  ): Promise<void> {
    if (chatId >= 0) return;
    await this.store.update((state) => {
      state.managedGroups = state.managedGroups || {};
      const key = String(chatId);
      const existing = state.managedGroups[key];
      const now = new Date().toISOString();
      state.managedGroups[key] = {
        chatId,
        title,
        ...(username ? { username } : {}),
        addedAt: existing?.addedAt || now,
        updatedAt: now,
      };
    });
  }

  async removeManagedGroup(chatId: number): Promise<void> {
    await this.store.update((state) => {
      delete state.managedGroups?.[String(chatId)];
    });
  }

  async beginConnect(chatId: number, userId: number): Promise<void> {
    await this.store.update((state) => {
      state.pendingConnects = state.pendingConnects || {};
      state.pendingConnects[`${chatId}:${userId}`] = {
        sourceChatId: chatId,
        userId,
        requestedAt: new Date().toISOString(),
      };
    });
  }

  async getPendingConnect(chatId: number, userId: number) {
    const state = await this.store.load();
    return state.pendingConnects?.[`${chatId}:${userId}`];
  }

  async clearPendingConnect(chatId: number, userId: number): Promise<void> {
    await this.store.update((state) => {
      delete state.pendingConnects?.[`${chatId}:${userId}`];
    });
  }

  async setConnectedGroup(
    sourceChatId: number,
    sourceGroupName: string | undefined,
    sourceUsername: string | undefined,
    targetChatId: number,
    targetGroupName: string,
    targetUsername?: string,
  ): Promise<void> {
    await this.store.update((state) => {
      state.connectedGroups = state.connectedGroups || {};
      state.connectedGroups[String(sourceChatId)] = {
        sourceChatId,
        ...(sourceGroupName ? { sourceGroupName } : {}),
        ...(sourceUsername ? { sourceUsername } : {}),
        targetChatId,
        targetGroupName,
        ...(targetUsername ? { targetUsername } : {}),
        connectedAt: new Date().toISOString(),
      };
    });
  }

  async getConnectedGroup(sourceChatId: number) {
    const state = await this.store.load();
    return state.connectedGroups?.[String(sourceChatId)];
  }

  async getActivityCountLimits(
    chatId?: number,
  ): Promise<Partial<ActivityCountLimits>> {
    const state = await this.store.load();
    if (chatId !== undefined) {
      return {
        ...(state.activityCountLimits || {}),
        ...(state.groupActivityCountLimits?.[String(chatId)] || {}),
      };
    }
    return { ...state.activityCountLimits };
  }

  async setActivityCountLimit(
    kind: ActivityKind,
    count: number,
    chatId?: number,
  ): Promise<Partial<ActivityCountLimits>> {
    let limits: Partial<ActivityCountLimits> = {};
    await this.store.update((state) => {
      if (chatId !== undefined) {
        state.groupActivityCountLimits = state.groupActivityCountLimits || {};
        const key = String(chatId);
        limits = {
          ...(state.activityCountLimits || {}),
          ...(state.groupActivityCountLimits[key] || {}),
          [kind]: count,
        };
        state.groupActivityCountLimits[key] = {
          ...(state.groupActivityCountLimits[key] || {}),
          [kind]: count,
        };
        return;
      }
      limits = { ...(state.activityCountLimits || {}), [kind]: count };
      state.activityCountLimits = limits;
    });
    return limits;
  }

  async getActivityLimits(chatId?: number): Promise<ActivityLimits> {
    const state = await this.store.load();
    return {
      ...this.config.activityLimits,
      ...state.activityLimits,
      ...(chatId !== undefined
        ? state.groupActivityLimits?.[String(chatId)] || {}
        : {}),
    };
  }

  async buildActivityReminderMessage(
    activity: ActiveActivity,
    locale: Locale,
  ): Promise<string> {
    const state = await this.store.load();
    const activityName = activityLabelForState(state, activity.chatId, activity.kind, locale);
    const customTemplate = getGroupActivityReplyTemplate(
      state.groupActivityReplyMessages,
      activity.chatId,
      locale,
      "timeoutReminder",
    );

    const values = {
      user_name: activity.displayName,
      user_id: activity.userId,
      activity: activityName,
    };
    if (customTemplate) return renderActivityReplyTemplate(customTemplate, values);
    return this.renderBotReplyMessage(
      locale,
      "timeoutReminder",
      getLocale(locale).timeoutReminder(activity.displayName, activity.userId, activityName),
      values,
    );
  }

  async isActivityReminderEnabled(): Promise<boolean> {
    const state = await this.store.load();
    return state.reminderEnabled !== false;
  }

  async setActivityReminderEnabled(enabled: boolean): Promise<boolean> {
    await this.store.update((state) => {
      state.reminderEnabled = enabled;
    });
    return enabled;
  }

  async setActivityLimit(
    kind: ActivityKind,
    minutes: number,
    chatId?: number,
  ): Promise<ActivityLimits> {
    let limits: ActivityLimits = { ...this.config.activityLimits };
    await this.store.update((state) => {
      if (chatId !== undefined) {
        state.groupActivityLimits = state.groupActivityLimits || {};
        const key = String(chatId);
        state.groupActivityLimits[key] = {
          ...(state.groupActivityLimits[key] || {}),
          [kind]: minutes,
        };
        limits = {
          ...this.config.activityLimits,
          ...state.activityLimits,
          ...state.groupActivityLimits[key],
        };
        return;
      }
      limits = {
        ...this.config.activityLimits,
        ...state.activityLimits,
        [kind]: minutes,
      };
      state.activityLimits = limits;
    });
    return limits;
  }

  async getGroupWarnings(chatId: number, limit = 30) {
    const state = await this.store.load();
    return (state.groupWarnings?.[String(chatId)] || [])
      .slice(-Math.max(1, Math.min(limit, 100)))
      .reverse();
  }

  async getActivityNames(
    chatId: number,
  ): Promise<Partial<Record<ActivityKind, string>>> {
    const state = await this.store.load();
    return state.groupActivityNames?.[String(chatId)]
      ? structuredClone(state.groupActivityNames[String(chatId)])
      : {};
  }

  async setActivityNames(
    chatId: number,
    input: Partial<Record<ActivityKind, unknown>>,
  ): Promise<void> {
    await this.store.update((state) => {
      const groupKey = String(chatId);
      const current = {
        ...(state.groupActivityNames?.[groupKey] || {}),
      } as Partial<Record<ActivityKind, string>>;

      for (const kind of trackedActivities) {
        if (!Object.prototype.hasOwnProperty.call(input, kind)) continue;
        const normalized = normalizeActivityName(input[kind]);
        if (normalized) current[kind] = normalized;
        else delete current[kind];
      }

      state.groupActivityNames = state.groupActivityNames || {};
      if (Object.keys(current).length) {
        state.groupActivityNames[groupKey] = current;
      } else {
        delete state.groupActivityNames[groupKey];
        if (!Object.keys(state.groupActivityNames).length) {
          delete state.groupActivityNames;
        }
      }
    });
  }

  async getActivityReplyMessages(
    chatId: number,
  ): Promise<NonNullable<BotState["groupActivityReplyMessages"]>[string]> {
    const state = await this.store.load();
    const messages = state.groupActivityReplyMessages?.[String(chatId)];
    return messages ? structuredClone(messages) : {};
  }

  async getActivityReplyEditor(
    chatId: number,
  ): Promise<{
    en: ActivityReplyEditorLocale;
    mm: ActivityReplyEditorLocale;
    zh: ActivityReplyEditorLocale;
  }> {
    const messages = await this.getActivityReplyMessages(chatId);
    return {
      en: buildActivityReplyEditorLocale("en", messages?.en),
      mm: buildActivityReplyEditorLocale("mm", messages?.mm),
      zh: buildActivityReplyEditorLocale("zh", messages?.zh),
    };
  }

  async setActivityReplyMessages(
    chatId: number,
    input: Record<
      Locale,
      Partial<Record<(typeof ACTIVITY_REPLY_KEYS)[number], unknown>>
    >,
  ): Promise<void> {
    await this.store.update((state) => {
      const groupKey = String(chatId);
      const existing = state.groupActivityReplyMessages?.[groupKey] || {};
      const next: NonNullable<BotState["groupActivityReplyMessages"]>[string] =
        {
          ...(existing.en ? { en: { ...existing.en } } : {}),
          ...(existing.mm ? { mm: { ...existing.mm } } : {}),
          ...(existing.zh ? { zh: { ...existing.zh } } : {}),
        };

      for (const locale of ["en", "mm", "zh"] as const) {
        const incoming = input[locale] || {};
        const current = { ...(next[locale] || {}) };

        for (const key of ACTIVITY_REPLY_KEYS) {
          if (!Object.prototype.hasOwnProperty.call(incoming, key)) continue;
          const normalized = normalizeActivityReplyTemplate(
            locale,
            key,
            incoming[key],
          );
          if (normalized) current[key] = normalized;
          else delete current[key];
        }

        if (Object.keys(current).length) next[locale] = current;
        else delete next[locale];
      }

      const hasMessages = Object.values(next).some(
        (localeMessages) =>
          localeMessages && Object.keys(localeMessages).length > 0,
      );

      state.groupActivityReplyMessages =
        state.groupActivityReplyMessages || {};
      if (hasMessages) {
        state.groupActivityReplyMessages[groupKey] = next;
      } else {
        delete state.groupActivityReplyMessages[groupKey];
        if (!Object.keys(state.groupActivityReplyMessages).length) {
          delete state.groupActivityReplyMessages;
        }
      }
    });
  }

  async dueActivityReminders(now = new Date()): Promise<ActiveActivity[]> {
    if (!(await this.isActivityReminderEnabled())) return [];
    return this.store.listDueActiveActivities(now, REMINDER_GRACE_MS);
  }

  async claimActivityReminder(
    candidate: Pick<ActiveActivity, "chatId" | "userId" | "startedAt">,
    now = new Date(),
  ): Promise<ActivityReminderClaim | undefined> {
    const claim = await this.store.claimActiveActivityReminder(
      candidate,
      now,
      REMINDER_GRACE_MS,
      REMINDER_CLAIM_LEASE_MS,
    );
    if (!claim) return undefined;

    const state = await this.store.load();
    const key = userKey(candidate.chatId, candidate.userId);
    return {
      activity: claim.activity,
      locale: state.users[key]?.locale || "en",
      claimedAt: claim.claimedAt,
    };
  }

  async markActivityReminderSent(
    claim: ActivityReminderClaim,
    sentAt = new Date(),
  ): Promise<void> {
    await this.store.markActiveActivityReminderSent(claim, sentAt);
  }

  async releaseActivityReminderClaim(
    claim: ActivityReminderClaim,
  ): Promise<void> {
    await this.store.releaseActiveActivityReminderClaim(claim);
  }

  async getBotStats() {
    const state = await this.store.load();
    const privateUserIds = new Set<number>();
    const groupIds = new Set<number>();

    for (const profile of Object.values(state.users)) {
      if (profile.chatId > 0) privateUserIds.add(profile.userId);
      if (profile.chatId < 0) groupIds.add(profile.chatId);
    }

    const activeActivities = (await this.store.listActiveActivities()).length;

    return {
      privateUsers: privateUserIds.size,
      groups: groupIds.size,
      activeActivities,
    };
  }

  async active(
    chatId: number,
    userId: number,
  ): Promise<ActiveActivity | undefined> {
    return this.store.getActiveActivity(chatId, userId);
  }

  async listActiveActivities(): Promise<ActiveActivity[]> {
    return this.store.listActiveActivities();
  }

  async snapshot(): Promise<BotState> {
    const state = structuredClone(await this.store.load());
    const activities = await this.store.listActiveActivities();
    state.activeActivities = Object.fromEntries(
      activities.map((activity) => [
        userKey(activity.chatId, activity.userId),
        activity,
      ]),
    );
    return state;
  }
}

export { formatDuration, formatDateTime, localDateKey, trackedActivities };
