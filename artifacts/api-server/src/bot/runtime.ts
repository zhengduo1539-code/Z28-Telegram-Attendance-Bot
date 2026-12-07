export type BotRuntimeStatus = {
  enabled: boolean;
  running: boolean;
  lastPollAt?: string;
  lastUpdateAt?: string;
  lastError?: string;
};

let status: BotRuntimeStatus = {
  enabled: false,
  running: false,
};

export const setBotStatus = (next: Partial<BotRuntimeStatus>) => {
  status = { ...status, ...next };
};

export const getBotStatus = (): BotRuntimeStatus => ({ ...status });
