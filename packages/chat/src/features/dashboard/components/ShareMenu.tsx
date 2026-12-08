import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useDownloadButtonLabel } from '@/app/UDIChatContext';
import { useSessionActions } from '../hooks/useSessionActions';
import { useDownloadItems } from '../hooks/useDownloadItems';
import type { MenuAction } from '../types';

function Item({ label, Icon, disabled, onSelect }: MenuAction) {
  return (
    <DropdownMenuItem onClick={onSelect} disabled={disabled}>
      {Icon && <Icon />}
      {label}
    </DropdownMenuItem>
  );
}

/**
 * The dashboard's actions container: the session (export, import, saved in
 * the browser), the downloads, and the issue report. The design calls it
 * Share; it holds whatever takes the session or its data out of the chat.
 */
export function ShareMenu() {
  const session = useSessionActions();
  const downloads = useDownloadItems();
  const downloadLabel = useDownloadButtonLabel();
  const item = (action: MenuAction, i: number) => <Item key={`${action.label}-${i}`} {...action} />;

  return (
    <>
      {session.dialogs}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="outline" size="sm" className="udi:px-3 udi:text-sm" />}
        >
          Share
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="udi:min-w-52">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Session</DropdownMenuLabel>
            {session.items.map(item)}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>{downloadLabel}</DropdownMenuLabel>
            {downloads.items.map(item)}
            {downloads.custom.length > 0 && <DropdownMenuSeparator />}
            {downloads.custom.map(item)}
          </DropdownMenuGroup>
          {session.reportIssue && (
            <>
              <DropdownMenuSeparator />
              <Item {...session.reportIssue} />
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
