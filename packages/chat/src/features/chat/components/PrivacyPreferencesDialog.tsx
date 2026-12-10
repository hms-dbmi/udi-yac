import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useGlobal, useGlobalStore } from '@/app/UDIChatContext';
import type { TracingPreference } from '@/stores/globalStore';

/**
 * Asks whether the user shares their conversations with developers
 * (`tracing: 'ask'`). Opens on its own while unanswered, once per load and not
 * while read-only (there is no chat to record then), and from Privacy
 * preferences in the Session menu. Closing it without an answer leaves the
 * conversations redacted and asks again on the next load.
 */
export function PrivacyPreferencesDialog() {
  const open = useGlobal((s) => s.privacyDialogOpen);
  const preference = useGlobal((s) => s.tracingPreference);
  const readOnly = useGlobal((s) => s.readOnly);
  const globalStore = useGlobalStore();
  const asked = useRef(false);

  useEffect(() => {
    if (asked.current || readOnly || preference !== null) return;
    asked.current = true;
    globalStore.getState().setPrivacyDialogOpen(true);
  }, [readOnly, preference, globalStore]);

  const answer = (choice: TracingPreference) => {
    const { setTracingPreference, setPrivacyDialogOpen } = globalStore.getState();
    setTracingPreference(choice);
    setPrivacyDialogOpen(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !next && globalStore.getState().setPrivacyDialogOpen(false)}
    >
      <DialogContent className="udi:sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Manage your privacy preferences</DialogTitle>
          <DialogDescription>
            Do you want to share your conversations with developers to help improve this assistant?
          </DialogDescription>
        </DialogHeader>
        <div className="udi:space-y-2 udi:text-xs udi:text-muted-foreground">
          <p>
            If you don&apos;t, we still record that a conversation happened and how much it cost,
            but not what was said. You can change this at any time under Privacy preferences.
          </p>
          {preference !== null && (
            <p>
              You are currently {preference === 'full' ? 'sharing' : 'not sharing'} your
              conversations.
            </p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => answer('redacted')}>
            Don&apos;t share
          </Button>
          <Button size="sm" onClick={() => answer('full')}>
            Share conversations
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
