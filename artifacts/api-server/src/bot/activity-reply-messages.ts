import type {
  ActivityReplyKey,
  ActivityReplyLocaleMessages,
  GroupActivityReplyMessages,
  Locale,
} from "./types";

export const ACTIVITY_REPLY_KEYS = [
  "noActive",
  "alreadyActive",
  "started",
  "settled",
  "dailyCountLimitReached",
  "timeoutReminder",
  "groupTimeoutNotification",
] as const;

export const ACTIVITY_REPLY_MAX_LENGTH = 1200;

export const ACTIVITY_REPLY_VARIABLES: Record<ActivityReplyKey, readonly string[]> = {
  noActive: ["user_name", "user_id"],
  alreadyActive: ["user_name", "user_id", "activity"],
  started: ["user_name", "user_id", "activity", "time", "count", "limit_minutes"],
  settled: [
    "user_name", "user_id", "activity", "start_time", "duration", "limit_minutes",
    "today_activity_time", "today_total_time", "today_eat_count", "today_wc_count",
    "today_smoke_count", "today_wcd_count", "timeout_duration",
  ],
  dailyCountLimitReached: ["user_name", "user_id", "activity", "count_limit"],
  timeoutReminder: ["user_name", "user_id", "activity"],
  groupTimeoutNotification: [
    "group_name", "group_id", "user_name", "user_id", "activity",
    "timeout_duration", "warning_time",
  ],
};

const DEFAULT_ACTIVITY_REPLY_TEMPLATES: Record<Locale, Record<ActivityReplyKey, string>> = {
  en: {
    noActive: [
      "User: {user_name}",
      "User ID: {user_id}",
      "Status: ❌ Back to Seat Check-In Failed!",
      "Reason: You do not have an active activity.",
      "Tip: Start an activity first, then use /back when you return.",
    ].join("\n"),
    alreadyActive: [
      "User: {user_name}",
      "User ID: {user_id}",
      "Status: ❌ Check-In Failed!",
      "Reason: You have an ongoing activity: {activity}",
      "Hint: Please use /back before starting another activity.",
    ].join("\n"),
    started: [
      "[[tg-bold:User]]: {user_name}",
      "[[tg-bold:User ID]]: {user_id}",
      "[[tg-code:------------------------]]",
      "✅ [[tg-bold:Check-In Succeeded:]] {activity} - {time}",
      "[[tg-bold:Attention:]] This is your [[tg-bold:{count}]] time {activity}.",
      "[[tg-code:------------------------]]",
      "[[tg-bold:Time Limit for This Activity:]] {limit_minutes} minute",
      "[[tg-code:------------------------]]",
      "[[tg-bold:Tip:]] [[tg-code:Please check in Back to Seat after completing the activity.]]",
      "[[tg-code:------------------------]]",
      "[[tg-bold:Back to Seat:]] /back",
      "[[tg-code:------------------------]]",
    ].join("\n"),
    settled: [
      "[[tg-bold:User]]: {user_name}",
      "[[tg-bold:User ID]]: {user_id}",
      "[[tg-code:------------------------]]",
      "✅ {start_time} [[tg-bold:Back to Seat Check-In Succeeded:]] {activity}",
      "[[tg-code:------------------------]]",
      "[[tg-bold:Hint:]] [[tg-code:This activity's time has been settled.]]",
      "[[tg-code:------------------------]]",
      "[[tg-bold:Time Used for This Activity:]] {duration}",
      "[[tg-code:------------------------]]",
      "[[tg-bold:Total {activity} time today:]] {today_activity_time}",
      "[[tg-bold:Total time for all activities today:]] {today_total_time}",
      "[[tg-code:------------------------]]",
      "[[tg-bold:Warning:]] [[tg-code:You have exceeded the time limit for this activity!]]",
      "[[tg-bold:Timeout duration for Activity:]] {timeout_duration}",
      "[[tg-code:------------------------]]",
      "[[tg-bold:Today's Eat:]] {today_eat_count} times",
      "[[tg-bold:Today's WC:]] {today_wc_count} times",
      "[[tg-bold:Today's Smoke:]] {today_smoke_count} times",
      "[[tg-bold:Today's WCD:]] {today_wcd_count} times",
    ].join("\n"),
    dailyCountLimitReached: [
      "User: {user_name}",
      "User ID: {user_id}",
      "⚠️ Warning: Your daily {activity} usage has reached the limit of {count_limit} times.",
    ].join("\n"),
    timeoutReminder: [
      "User: {user_name}",
      "User ID: {user_id}",
      "⚠️ Warning: Your {activity} activity is overdue. Please return to your seat.",
      "Back to Seat: /back",
    ].join("\n"),
    groupTimeoutNotification: [
      "Group: {group_name}",
      "Group ID: {group_id}",
      "User: {user_name}",
      "User ID: {user_id}",
      "Activity: {activity}",
      "Status: Single activity exceeded time limit",
      "Overtime: {timeout_duration}",
      "Warning Time: {warning_time}",
    ].join("\n"),
  },
  zh: {
    noActive: [
      "用户：{user_name}", "用户标识：{user_id}", "状态：❌ 回座打卡失败！",
      "原因：您没有进行中的活动。", "提示：请先开始活动，返回后再使用 /back。",
    ].join("\n"),
    alreadyActive: [
      "用户：{user_name}", "用户标识：{user_id}", "状态：❌ 打卡失败！",
      "原因：您正在进行的活动：{activity}", "提示：开始其他活动前，请先使用 /back。",
    ].join("\n"),
    started: [
      "[[tg-bold:用户]]：{user_name}", "[[tg-bold:用户标识]]：{user_id}",
      "[[tg-code:------------------------]]",
      "✅ [[tg-bold:打卡成功：]]{activity} - {time}",
      "[[tg-bold:注意：]]这是第 [[tg-bold:{count}]] 次{activity}。",
      "[[tg-code:------------------------]]",
      "[[tg-bold:本次活动时间限制：]]{limit_minutes} 分钟",
      "[[tg-code:------------------------]]",
      "[[tg-bold:提示：]] [[tg-code:活动完成后请及时打卡回座。]]",
      "[[tg-code:------------------------]]",
      "[[tg-bold:回座：]]/back",
      "[[tg-code:------------------------]]",
    ].join("\n"),
    settled: [
      "[[tg-bold:用户]]：{user_name}", "[[tg-bold:用户标识]]：{user_id}",
      "[[tg-code:------------------------]]",
      "✅ {start_time} [[tg-bold:回座打卡成功：]]{activity}",
      "[[tg-code:------------------------]]", "[[tg-bold:提示：]] [[tg-code:本次活动时间已结算。]]",
      "[[tg-code:------------------------]]", "[[tg-bold:本次活动耗时：]]{duration}",
      "[[tg-code:------------------------]]", "[[tg-bold:今日累计{activity}时间：]]{today_activity_time}",
      "[[tg-bold:今日累计活动总时间：]]{today_total_time}",
      "[[tg-code:------------------------]]", "[[tg-bold:警告：]] [[tg-code:本次活动已超过时间限制！]]",
      "[[tg-bold:本次活动超时时长：]]{timeout_duration}",
      "[[tg-code:------------------------]]",
      "[[tg-bold:今日吃饭：]]{today_eat_count} 次", "[[tg-bold:今日上厕所：]]{today_wc_count} 次",
      "[[tg-bold:今日抽烟：]]{today_smoke_count} 次", "[[tg-bold:今日 WCD：]]{today_wcd_count} 次",
    ].join("\n"),
    dailyCountLimitReached: [
      "用户：{user_name}", "用户标识：{user_id}",
      "⚠️ 警告：您今天使用 {activity} 的次数已达到 {count_limit} 次的上限。",
    ].join("\n"),
    timeoutReminder: [
      "用户：{user_name}", "用户标识：{user_id}",
      "⚠️ 警告：您本次{activity}已超时，请尽快回座！", "回座：/back",
    ].join("\n"),
    groupTimeoutNotification: [
      "群组：{group_name}", "群组标识：{group_id}", "用户：{user_name}", "用户标识：{user_id}",
      "打卡活动：{activity}", "状态：单次活动超过时间限制",
      "超时时长：{timeout_duration}", "提醒时间：{warning_time}",
    ].join("\n"),
  },
  mm: {
    noActive: [
      "User: {user_name}", "User ID: {user_id}", "Status: ❌ ထိုင်ခုံသို့ပြန် Check-In မအောင်မြင်ပါ။",
      "အကြောင်းရင်း: လက်ရှိလုပ်ဆောင်နေသော activity မရှိပါ။", "အကြံပြုချက်: Activity တစ်ခုကို အရင်စတင်ပြီး ပြန်လာသောအခါ /back ကိုသုံးပါ။",
    ].join("\n"),
    alreadyActive: [
      "User: {user_name}", "User ID: {user_id}", "Status: ❌ Check-In မအောင်မြင်ပါ။",
      "အကြောင်းရင်း: လက်ရှိ activity: {activity}", "အကြံပြုချက်: အခြား activity မစတင်မီ /back ကိုအရင်သုံးပါ။",
    ].join("\n"),
    started: [
      "[[tg-bold:User]]: {user_name}", "[[tg-bold:User ID]]: {user_id}",
      "[[tg-code:------------------------]]",
      "✅ [[tg-bold:Check-In အောင်မြင်ပါသည်:]] {activity} - {time}",
      "[[tg-bold:သတိ:]] {activity} ကို [[tg-bold:{count}]] ကြိမ်မြောက် အသုံးပြုခြင်းဖြစ်ပါသည်။",
      "[[tg-code:------------------------]]",
      "[[tg-bold:ဤ activity အတွက် အချိန်ကန့်သတ်ချက်:]] {limit_minutes} မိနစ်",
      "[[tg-code:------------------------]]",
      "[[tg-bold:အကြံပြုချက်:]] [[tg-code:Activity ပြီးဆုံးပါက ထိုင်ခုံသို့ပြန်ပြီး check-in လုပ်ပါ။]]",
      "[[tg-code:------------------------]]",
      "[[tg-bold:ထိုင်ခုံသို့ပြန်ရန်:]] /back",
      "[[tg-code:------------------------]]",
    ].join("\n"),
    settled: [
      "[[tg-bold:User]]: {user_name}", "[[tg-bold:User ID]]: {user_id}", "[[tg-code:------------------------]]",
      "✅ {start_time} [[tg-bold:ထိုင်ခုံသို့ပြန် Check-In အောင်မြင်ပါသည်:]] {activity}",
      "[[tg-code:------------------------]]", "[[tg-bold:အကြံပြုချက်:]] [[tg-code:ဤ activity ၏ အချိန်ကို အပြီးသတ်တွက်ချက်ပြီးပါပြီ။]]",
      "[[tg-code:------------------------]]", "[[tg-bold:ဤ activity အသုံးပြုချိန်:]] {duration}",
      "[[tg-code:------------------------]]", "[[tg-bold:ယနေ့ {activity} စုစုပေါင်းအချိန်:]] {today_activity_time}",
      "[[tg-bold:ယနေ့ activity အားလုံး စုစုပေါင်းအချိန်:]] {today_total_time}",
      "[[tg-code:------------------------]]",
      "[[tg-bold:သတိပေးချက်:]] [[tg-code:ဤ activity ၏ အချိန်ကန့်သတ်ချက်ကို ကျော်လွန်သွားပါပြီ။]]",
      "[[tg-bold:ဤ activity အတွက် ကျော်လွန်ချိန်:]] {timeout_duration}",
      "[[tg-code:------------------------]]",
      "[[tg-bold:ယနေ့ အစားအသောက်:]] {today_eat_count} ကြိမ်", "[[tg-bold:ယနေ့ အိမ်သာ:]] {today_wc_count} ကြိမ်",
      "[[tg-bold:ယနေ့ ဆေးလိပ်:]] {today_smoke_count} ကြိမ်", "[[tg-bold:ယနေ့ WCD:]] {today_wcd_count} ကြိမ်",
    ].join("\n"),
    dailyCountLimitReached: [
      "User: {user_name}", "User ID: {user_id}",
      "⚠️ သတိပေးချက်: ယနေ့ {activity} အသုံးပြုမှုသည် {count_limit} ကြိမ် ကန့်သတ်ချက်သို့ ရောက်ရှိပါပြီ။",
    ].join("\n"),
    timeoutReminder: [
      "User: {user_name}", "User ID: {user_id}",
      "⚠️ သတိပေးချက်: သင့် {activity} activity သည် အချိန်ကျော်လွန်နေပါပြီ။ ထိုင်ခုံသို့ အမြန်ပြန်ပေးပါ။",
      "ထိုင်ခုံသို့ပြန်ရန်: /back",
    ].join("\n"),
    groupTimeoutNotification: [
      "Group: {group_name}", "Group ID: {group_id}", "User: {user_name}", "User ID: {user_id}",
      "Activity: {activity}", "အခြေအနေ: Activity တစ်ခု၏ အချိန်ကန့်သတ်ချက်ကို ကျော်လွန်သွားပါပြီ။",
      "ကျော်လွန်ချိန်: {timeout_duration}", "သတိပေးချိန်: {warning_time}",
    ].join("\n"),
  },
};

const escapeHtml = (value: string): string =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");

export const getDefaultActivityReplyTemplate = (locale: Locale, key: ActivityReplyKey): string =>
  DEFAULT_ACTIVITY_REPLY_TEMPLATES[locale][key];

export const validateActivityReplyTemplate = (
  locale: Locale,
  key: ActivityReplyKey,
  value: unknown,
): string | undefined => {
  if (locale !== "en" && locale !== "zh" && locale !== "mm") return "Unsupported reply language.";
  if (!(ACTIVITY_REPLY_KEYS as readonly string[]).includes(key)) {
    return "Unsupported activity reply.";
  }
  if (typeof value !== "string") return "Reply template must be text.";

  const normalized = value.trim();
  if (!normalized) return undefined;
  if (normalized.length > ACTIVITY_REPLY_MAX_LENGTH) {
    return `Reply template must be at most ${ACTIVITY_REPLY_MAX_LENGTH} characters.`;
  }

  const allowed = new Set(ACTIVITY_REPLY_VARIABLES[key]);
  const placeholders = normalized.match(/\{[a-z0-9_]+\}/g) || [];
  for (const placeholder of placeholders) {
    if (!allowed.has(placeholder.slice(1, -1))) {
      return `Unsupported placeholder ${placeholder} for ${key}.`;
    }
  }
  return undefined;
};

export const normalizeActivityReplyTemplate = (
  locale: Locale,
  key: ActivityReplyKey,
  value: unknown,
): string | undefined => {
  const error = validateActivityReplyTemplate(locale, key, value);
  if (error) throw new Error(error);
  if (typeof value !== "string") return undefined;
  const normalized = value.trim();
  if (!normalized || normalized === DEFAULT_ACTIVITY_REPLY_TEMPLATES[locale][key]) return undefined;
  return normalized;
};

const restoreCustomEmojiMarkers = (renderedTemplate: string): string =>
  renderedTemplate.replace(
    /\[\[tg-emoji:(\d+):([A-Za-z0-9%._~-]+)\]\]/g,
    (marker, emojiId: string, encodedAlternative: string) => {
      try {
        const alternative = decodeURIComponent(encodedAlternative);
        if (!alternative) return marker;
        return `<tg-emoji emoji-id="${emojiId}">${escapeHtml(alternative)}</tg-emoji>`;
      } catch {
        return marker;
      }
    },
  );

const restoreMonospaceMarkers = (renderedTemplate: string): string =>
  renderedTemplate.replace(
    /\[\[tg-(code|pre):([^\]]*)\]\]/g,
    (marker, type: string, encodedContent: string) => {
      try {
        const content = escapeHtml(decodeURIComponent(encodedContent));
        return type === "pre" ? `<pre>${content}</pre>` : `<code>${content}</code>`;
      } catch {
        return marker;
      }
    },
  );

const restoreBoldMarkers = (renderedTemplate: string): string =>
  renderedTemplate.replace(/\[\[tg-bold:([\s\S]*?)\]\]/g, (_marker, content: string) =>
    `<b>${content}</b>`,
  );

export const renderActivityReplyTemplate = (
  template: string,
  values: Record<string, string | number>,
): string => {
  const safeTemplate = escapeHtml(template);
  // Restore markers before interpolation to prevent dynamic user values from creating tags.
  const safeTemplateWithEmoji = restoreCustomEmojiMarkers(safeTemplate);
  const safeTemplateWithFormatting = restoreMonospaceMarkers(safeTemplateWithEmoji);
  const interpolated = safeTemplateWithFormatting.replace(/\{([a-z0-9_]+)\}/g, (placeholder, name) => {
    if (!Object.prototype.hasOwnProperty.call(values, name)) return placeholder;
    return `<code>${escapeHtml(String(values[name]))}</code>`;
  });
  const formatted = restoreBoldMarkers(interpolated);
  // Group-specific and legacy custom templates may contain plain labels instead
  // of formatting markers. Apply Telegram HTML bold to those labels as well.
  return formatted.replace(
    /(^|\\n)([^<\\n]*?:)(?=\\s|$)/g,
    (_match, lineBreak: string, label: string) => `${lineBreak}<b>${label}</b>`,
  );
};

const isTimeoutWarningLine = (line: string): boolean => {
  const normalized = line.toLowerCase();
  if (normalized.includes("{timeout_duration}")) return true;

  const timeoutDurationLabel =
    /timeout\s*(duration|time)|overtime|ကျော်လွန်ချိန်|အချိန်ပို|超时时间|超时时长|超时时间/i.test(line);
  if (timeoutDurationLabel) return true;

  return (
    line.includes("⚠️") &&
    /warning|exceed|time limit|overdue|timeout|ကျော်လွန်|သတိပေး|အချိန်ကန့်သတ်|超时|超出|警告/i.test(line)
  );
};

export const renderSettledActivityReplyTemplate = (
  template: string,
  values: Record<string, string | number>,
): string => {
  const hasTimeout = String(values.timeout_duration ?? "").trim().length > 0;
  const visibleTemplate = template
    .split(/\r?\n/)
    .filter((line) => {
      if (!hasTimeout && isTimeoutWarningLine(line)) return false;
      const countPlaceholder = line.match(/\{(today_(?:eat|wc|smoke|wcd)_count)\}/);
      if (countPlaceholder && Number(values[countPlaceholder[1]] ?? 0) <= 0) return false;
      return true;
    })
    .join("\n");
  return renderActivityReplyTemplate(visibleTemplate, values);
};

export const getGroupActivityReplyTemplate = (
  messages: GroupActivityReplyMessages | undefined,
  groupId: number,
  locale: Locale,
  key: ActivityReplyKey,
): string | undefined => {
  const value = messages?.[String(groupId)]?.[locale]?.[key];
  return typeof value === "string" && value.trim() ? value : undefined;
};

export type ActivityReplyEditorItem = {
  value: string;
  defaultValue: string;
  customized: boolean;
  variables: readonly string[];
};

export type ActivityReplyEditorLocale = Record<ActivityReplyKey, ActivityReplyEditorItem>;

export const buildActivityReplyEditorLocale = (
  locale: Locale,
  messages: ActivityReplyLocaleMessages | undefined,
): ActivityReplyEditorLocale => {
  const result = {} as ActivityReplyEditorLocale;
  for (const key of ACTIVITY_REPLY_KEYS) {
    const custom = messages?.[key];
    const defaultValue = getDefaultActivityReplyTemplate(locale, key);
    const hasCustom = typeof custom === "string" && custom.trim() !== "";
    result[key] = {
      value: hasCustom ? custom : defaultValue,
      defaultValue,
      customized: hasCustom && custom !== defaultValue,
      variables: ACTIVITY_REPLY_VARIABLES[key],
    };
  }
  return result;
};
