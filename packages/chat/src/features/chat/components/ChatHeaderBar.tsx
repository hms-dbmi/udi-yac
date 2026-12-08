import { useCallback, useState } from 'react';
import {
  Archive,
  ChevronLeft,
  Database,
  Ellipsis,
  FileDown,
  FlaskConical,
  Gauge,
  KeyRound,
  Lightbulb,
  RotateCcw,
  Save,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useGlobal, useGlobalStore, useMemoryBank, useTabs } from '@/app/UDIChatContext';
import { useExamplePrompts } from '../hooks/useExamplePrompts';
import { useDebugExports } from '../hooks/useDebugExports';
import { MemoryBankDialog } from './MemoryBankDialog';
import { SessionStatusDialog } from './SessionStatusDialog';
import type { QueryConfig } from '../api/completions';

interface ChatHeaderBarProps {
  config: QueryConfig;
  allowApiKey: boolean;
  hasApiKey: boolean;
  onSetApiKey: (key: string) => void;
  onClearApiKey: () => void;
  onShowAllChats: () => void;
  onReset: () => void;
  onExampleClick: (prompt: string) => void;
  isLoading: boolean;
}

/**
 * Top toolbar of the chat panel: the way back to All Chats and this chat's
 * title, then the reset button and an overflow menu (example prompts, memory
 * bank, API key & usage, debug exports).
 * Owns `debugMode` subscription so that toggling it does not re-render
 * MessageList, ChatInput, or ClosedVisualizationsPanel.
 */
export function ChatHeaderBar({
  config,
  allowApiKey,
  hasApiKey,
  onSetApiKey,
  onClearApiKey,
  onShowAllChats,
  onReset,
  onExampleClick,
  isLoading,
}: ChatHeaderBarProps) {
  const globalStore = useGlobalStore();
  const debugMode = useGlobal((s) => s.debugMode);
  const title = useTabs((s) => s.tabs.find((t) => t.id === s.activeTabId)?.name);
  const memoryBankEmpty = useMemoryBank((s) => s.closedVisualizations.size === 0);
  const { examplePrompts } = useExamplePrompts(config.apiBaseUrl);
  const {
    handleSaveConversation,
    handleExportTestCase,
    handleDownloadDataDomains,
    handleDownloadDataSchema,
  } = useDebugExports(config);
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [memoryBankOpen, setMemoryBankOpen] = useState(false);
  const [sessionOpen, setSessionOpen] = useState(false);
  const resetConfirmOpen = useGlobal((s) => s.resetConfirmOpen);
  const setResetConfirmOpen = useCallback(
    (open: boolean) => globalStore.getState().setResetConfirmOpen(open),
    [globalStore],
  );

  const handleConfirmReset = useCallback(() => {
    setResetConfirmOpen(false);
    onReset();
  }, [onReset, setResetConfirmOpen]);

  const handleExampleClick = useCallback(
    (prompt: string) => {
      setExamplesOpen(false);
      onExampleClick(prompt);
    },
    [onExampleClick],
  );

  return (
    <div className="udi:flex udi:items-center udi:justify-between udi:gap-2 udi:py-2 udi:pr-2">
      <nav aria-label="Chats" className="udi:flex udi:min-w-0 udi:items-center udi:gap-0.5">
        <button
          type="button"
          onClick={onShowAllChats}
          className="udi:flex udi:shrink-0 udi:items-center udi:rounded-sm udi:text-sm udi:font-medium udi:text-muted-foreground udi:outline-none udi:hover:text-foreground udi:focus-visible:shadow-udi-focus"
        >
          <ChevronLeft aria-hidden className="udi:size-6" />
          All Chats /
        </button>
        <h2 aria-current="page" className="udi:truncate udi:text-sm udi:font-medium">
          {title}
        </h2>
      </nav>
      <div className="udi:flex udi:items-center udi:gap-1">
        {/*
         * Dialogs opened from the menu are controlled from here: a menu item
         * unmounts with its popup, so it cannot host a DialogTrigger.
         */}
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger
              render={
                <DropdownMenuTrigger
                  render={<Button variant="ghost" size="icon-sm" aria-label="More actions" />}
                >
                  <Ellipsis />
                </DropdownMenuTrigger>
              }
            />
            <TooltipContent>More actions</TooltipContent>
          </Tooltip>
          <DropdownMenuContent align="end">
            {examplePrompts.length > 0 && (
              <DropdownMenuItem onClick={() => setExamplesOpen(true)}>
                <Lightbulb />
                Example prompts
              </DropdownMenuItem>
            )}
            <DropdownMenuItem disabled={memoryBankEmpty} onClick={() => setMemoryBankOpen(true)}>
              <Archive />
              Memory bank
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSessionOpen(true)}>
              {allowApiKey ? (
                <>
                  <KeyRound className={hasApiKey ? 'udi:text-green-600' : undefined} />
                  API key &amp; usage
                </>
              ) : (
                <>
                  <Gauge />
                  Usage
                </>
              )}
            </DropdownMenuItem>
            {debugMode && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSaveConversation}>
                  <Save />
                  Save conversation
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportTestCase}>
                  <FlaskConical />
                  Export test case
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDownloadDataDomains}>
                  <Database />
                  Download data domains
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDownloadDataSchema}>
                  <FileDown />
                  Download data schema
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        <Dialog open={examplesOpen} onOpenChange={setExamplesOpen}>
          <DialogContent className="udi:max-w-md udi:max-h-[70vh]">
            <DialogHeader>
              <DialogTitle className="udi:text-sm">Example Prompts</DialogTitle>
            </DialogHeader>
            <div className="udi:flex udi:flex-col udi:gap-1 udi:overflow-y-auto udi:max-h-[50vh]">
              {examplePrompts.map((prompt, i) => (
                <button
                  key={i}
                  className="udi:text-sm udi:text-left udi:text-foreground udi:hover:bg-muted udi:rounded udi:px-3 udi:py-2 udi:w-full"
                  onClick={() => handleExampleClick(prompt)}
                  disabled={isLoading}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </DialogContent>
        </Dialog>
        <MemoryBankDialog open={memoryBankOpen} onOpenChange={setMemoryBankOpen} />
        <SessionStatusDialog
          open={sessionOpen}
          onOpenChange={setSessionOpen}
          allowApiKey={allowApiKey}
          hasApiKey={hasApiKey}
          onSetApiKey={onSetApiKey}
          onClearApiKey={onClearApiKey}
        />
        <Dialog open={resetConfirmOpen} onOpenChange={setResetConfirmOpen}>
          <Tooltip>
            <TooltipTrigger
              render={
                <DialogTrigger
                  render={<Button variant="ghost" size="icon-sm" aria-label="Reset conversation" />}
                >
                  <RotateCcw />
                </DialogTrigger>
              }
            />
            <TooltipContent>Reset conversation</TooltipContent>
          </Tooltip>
          <DialogContent className="udi:max-w-sm">
            <DialogHeader>
              <DialogTitle className="udi:text-sm">Reset conversation?</DialogTitle>
              <DialogDescription>
                This clears the current chat, all open visualizations, brush selections, the
                closed-viz memory bank, and any active cross-chart filters. This cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" size="sm" />}>Cancel</DialogClose>
              <Button variant="destructive" size="sm" onClick={handleConfirmReset}>
                Reset
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
