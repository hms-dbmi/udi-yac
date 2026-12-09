import { useId, useState, type ComponentType, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

type Icon = ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;

/* The design's Chart Message shell: square at the bottom-left, toward the reply's start. */
const SHELL =
  'udi:relative udi:my-1 udi:overflow-hidden udi:rounded-lg udi:rounded-bl-[1px] udi:border udi:border-input udi:bg-background';

function CardIcon({ icon: Icon }: { icon: Icon }) {
  return <Icon aria-hidden className="udi:size-5 udi:shrink-0 udi:text-udi-text-secondary" />;
}

/**
 * Something a reply put on the dashboard (a chart, a filter): a grey header
 * saying what it is, which folds away the controls below it. Open by default,
 * as those controls are how it is changed from the chat. With no controls, the
 * body is empty and the fold hides.
 */
export function MessageCard({
  icon,
  kind,
  title,
  className,
  bodyClassName,
  action,
  children,
}: {
  icon: Icon;
  kind: string;
  title?: string;
  className?: string;
  bodyClassName?: string;
  /** Beside the fold in the header, e.g. the jump to the chart. */
  action?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const bodyId = useId();
  return (
    <div className={cn('udi:group/card', SHELL, className)}>
      {/* The fold button stretches over the whole header (its ::after), so
          `action` can sit beside it without nesting buttons. */}
      <div className="udi:relative udi:flex udi:items-center udi:gap-2 udi:bg-muted udi:p-2 udi:group-has-[[data-slot=card-body]:empty]/card:pointer-events-none">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          aria-label={title ? `${kind}: ${title}` : kind}
          onClick={() => setOpen(!open)}
          className="udi:flex udi:min-w-0 udi:flex-1 udi:flex-col udi:gap-0.5 udi:text-left udi:outline-none udi:after:absolute udi:after:inset-0 udi:focus-visible:after:inset-ring-2 udi:focus-visible:after:inset-ring-primary"
        >
          <span className="udi:flex udi:items-center udi:gap-1 udi:text-xs udi:text-udi-text-secondary">
            <CardIcon icon={icon} />
            {kind}
          </span>
          {title && (
            <span className="udi:truncate udi:text-sm udi:leading-5 udi:font-semibold">
              {title}
            </span>
          )}
        </button>
        {action && (
          <div className="udi:pointer-events-auto udi:relative udi:flex udi:items-center">
            {action}
          </div>
        )}
        <ChevronDown
          aria-hidden
          className={cn(
            'udi:size-5 udi:shrink-0 udi:transition-transform udi:group-has-[[data-slot=card-body]:empty]/card:hidden',
            open && 'udi:rotate-180',
          )}
        />
      </div>
      {/* Hidden rather than unmounted, so an empty body still hides the fold. */}
      <div
        id={bodyId}
        data-slot="card-body"
        hidden={!open}
        className={cn(
          'udi:flex udi:flex-col udi:gap-3 udi:border-t udi:border-input udi:p-2 udi:empty:hidden',
          bodyClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * The same card once what it stood for is gone (a closed chart, a removed
 * filter): dashed, the title struck through, a note, and the action that
 * brings it back.
 */
export function ClosedMessageCard({
  icon,
  title,
  note,
  action,
}: {
  icon: Icon;
  title: string;
  note: string;
  action?: ReactNode;
}) {
  return (
    <div className={cn(SHELL, 'udi:flex udi:items-center udi:gap-2 udi:border-dashed udi:p-2')}>
      <div className="udi:flex udi:min-w-0 udi:flex-1 udi:flex-col udi:gap-0.5">
        <div className="udi:flex udi:min-w-0 udi:items-center udi:gap-1">
          <CardIcon icon={icon} />
          <s className="udi:truncate udi:text-sm udi:text-udi-text-secondary">{title}</s>
        </div>
        <span className="udi:pl-6 udi:text-xs udi:text-udi-text-secondary">{note}</span>
      </div>
      {action}
    </div>
  );
}
