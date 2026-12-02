import { LayoutDashboard } from 'lucide-react';
import { useDashboard, useDashboardStore, usePluginForTool } from '@/app/UDIChatContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { FlatToolCall } from '@/types/messages';

/**
 * A plugin call in the chat: the view's name, and a way to put it back on the
 * dashboard once closed. Any other unknown tool name stays a plain badge.
 */
export function PluginCallChip({
  toolCall,
  messageIndex,
  toolCallIndex,
}: {
  toolCall: FlatToolCall;
  messageIndex?: number;
  toolCallIndex?: number;
}) {
  const plugin = usePluginForTool(toolCall.name);
  const dashboardStore = useDashboardStore();
  const key =
    messageIndex != null && toolCallIndex != null
      ? dashboardStore.getState().vizKey(messageIndex, toolCallIndex)
      : null;
  const shown = useDashboard((s) => (key ? s.pluginCards.has(key) : true));
  if (!plugin) {
    return (
      <Badge variant="outline" className="udi:text-xs">
        {toolCall.name}
      </Badge>
    );
  }
  return (
    <div className="udi:flex udi:items-center udi:gap-2 udi:text-sm">
      <LayoutDashboard className="udi:h-4 udi:w-4 udi:text-muted-foreground" />
      <span className="udi:font-medium">{plugin.label}</span>
      {!shown && key && (
        <Button
          variant="outline"
          size="xs"
          onClick={() =>
            dashboardStore.getState().addPluginCard(key, {
              tool: toolCall.name,
              args: toolCall.arguments,
              placement: plugin.placement,
            })
          }
        >
          Show on dashboard
        </Button>
      )}
    </div>
  );
}
