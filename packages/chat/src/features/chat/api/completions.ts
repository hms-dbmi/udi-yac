import type { Message, ToolCallMeta } from '@/types/messages';
import type { AgentDashboardState, AgentFilterEntry } from '@/features/dashboard';
import type { UDIPluginTool } from '@/types/plugins';
import { httpError } from '@/utils/httpError';

export interface QueryConfig {
  apiBaseUrl: string;
  authToken?: string;
  openAiKey?: string;
  model?: string;
  /** Tell the agent it may offer an issue report (see `UDIChatConfig.issueReporting`). */
  issueReporting?: boolean;
  /** The host's plugin tools, offered to the agent (see `UDIChatConfig.plugins`). */
  pluginTools?: readonly UDIPluginTool[];
  /** The chat has dashboard tabs, so the agent may open one (`OpenTab`). */
  tabs?: boolean;
}

function toYaml(obj: unknown, indent = 0): string {
  const pad = '  '.repeat(indent);
  if (obj === null || obj === undefined) return `${pad}null`;
  if (typeof obj === 'string') return `${pad}${obj}`;
  if (typeof obj === 'number' || typeof obj === 'boolean') return `${pad}${obj}`;
  if (Array.isArray(obj)) {
    return obj.map((item) => `${pad}- ${toYaml(item, indent + 1).trimStart()}`).join('\n');
  }
  if (typeof obj === 'object') {
    return Object.entries(obj)
      .map(([key, val]) => {
        const child = toYaml(val, indent + 1);
        if (typeof val === 'object' && val !== null) {
          return `${pad}${key}:\n${child}`;
        }
        return `${pad}${key}: ${child.trimStart()}`;
      })
      .join('\n');
  }
  return `${pad}${String(obj)}`;
}

function constructQueryBody(
  messages: Message[],
  model: string | undefined,
  dataSchema: string,
  dataDomains: string,
  filters: AgentFilterEntry[],
  dashboard: AgentDashboardState,
  issueReporting?: boolean,
  pluginTools?: readonly UDIPluginTool[],
  tabs?: boolean,
) {
  const agentTools = pluginTools?.filter((t) => t.agent !== false) ?? [];
  const processed = structuredClone(messages).map((msg) => {
    if (msg.role === 'user' && msg.tool_calls?.length) {
      const yamlParts = msg.tool_calls.map((call) => {
        const name = call.function?.name ?? call.name ?? 'unknown';
        const args = call.function?.arguments ?? call.arguments ?? {};
        return `tool_call: ${name}\n${toYaml(args)}`;
      });
      const yamlContent = yamlParts.join('\n---\n');
      return {
        role: msg.role,
        content: msg.content ? `${msg.content}\n\n${yamlContent}` : yamlContent,
      };
    }
    return msg;
  });

  return {
    ...(model ? { model } : {}),
    ...(issueReporting ? { issueReporting: true } : {}),
    ...(tabs ? { tabs: true } : {}),
    // Only the fields the agent reads, so no key a plugin adds reaches it.
    ...(agentTools.length
      ? {
          pluginTools: agentTools.map(({ name, description, parameters, split }) => ({
            name,
            description,
            parameters,
            ...(split ? { split: true } : {}),
          })),
        }
      : {}),
    messages: processed,
    dataSchema,
    dataDomains,
    filters,
    dashboard,
  };
}

export interface ToolCallResponse {
  name: string;
  arguments: Record<string, unknown>;
  /** Agent-side provenance (template + bindings); see ToolCallMeta. */
  meta?: ToolCallMeta;
}

/** Per-request token usage, parsed from the server's `X-Usage-*` headers. */
export interface Usage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  /** Cached share of `promptTokens` (0 when the provider doesn't report it). */
  cachedPromptTokens: number;
  /** Share of `promptTokens` written to the prompt cache (0 when not reported). */
  cacheWriteTokens: number;
  /** Reasoning share of `completionTokens` (0 when not reported). */
  reasoningTokens: number;
  model?: string;
}

export interface QueryResult {
  toolCalls: ToolCallResponse[];
  usage: Usage;
}

function parseUsage(headers: Headers): Usage {
  const num = (name: string) => Number(headers.get(name)) || 0;
  return {
    promptTokens: num('X-Usage-Prompt-Tokens'),
    completionTokens: num('X-Usage-Completion-Tokens'),
    totalTokens: num('X-Usage-Total-Tokens'),
    cachedPromptTokens: num('X-Usage-Cached-Prompt-Tokens'),
    cacheWriteTokens: num('X-Usage-Cache-Write-Tokens'),
    reasoningTokens: num('X-Usage-Reasoning-Tokens'),
    model: headers.get('X-Usage-Model') ?? undefined,
  };
}

export async function queryLLM(
  config: QueryConfig,
  messages: Message[],
  dataSchema: string,
  dataDomains: string,
  conversationId?: string,
  filters: AgentFilterEntry[] = [],
  dashboard: AgentDashboardState = { open: [], closed: [] },
  signal?: AbortSignal,
): Promise<QueryResult> {
  // The server honors a requested model only alongside a caller-supplied key —
  // whoever pays for the tokens picks the model. Sending it without a key would
  // just be ignored, so don't. Otherwise the server's GPT_MODEL_NAME applies.
  const model = config.openAiKey ? config.model : undefined;
  const body = constructQueryBody(
    messages,
    model,
    dataSchema,
    dataDomains,
    filters,
    dashboard,
    config.issueReporting,
    config.pluginTools,
    config.tabs,
  );

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  // Only when we were actually given a token. A deployment that proxies the
  // agent through its own backend attaches the header there — sending a
  // placeholder would just be something for that proxy to strip.
  if (config.authToken) {
    headers['Authorization'] = `Bearer ${config.authToken}`;
  }
  if (config.openAiKey) {
    headers['X-OpenAI-Key'] = config.openAiKey;
  }
  // Per-conversation ID for server-side tracing (Langfuse session grouping).
  if (conversationId) {
    headers['X-Conversation-Id'] = conversationId;
  }

  const response = await fetch(`${config.apiBaseUrl}/v1/yac/completions`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    throw await httpError(response);
  }

  const data = await response.json();
  return { toolCalls: data as ToolCallResponse[], usage: parseUsage(response.headers) };
}
