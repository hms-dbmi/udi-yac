import * as React from 'react';

import { cn } from '@/lib/utils';

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'udi:flex udi:field-sizing-content udi:min-h-16 udi:w-full udi:rounded-lg udi:border udi:border-input udi:bg-background udi:p-2 udi:text-base udi:transition-colors udi:outline-none udi:placeholder:text-muted-foreground udi:hover:border-ring udi:focus-visible:border-ring udi:focus-visible:shadow-udi-focus udi:disabled:cursor-not-allowed udi:disabled:bg-muted udi:disabled:text-udi-disabled udi:aria-invalid:border-destructive udi:aria-invalid:ring-3 udi:aria-invalid:ring-destructive/20 udi:md:text-sm udi:dark:bg-input/30 udi:dark:disabled:bg-input/80 udi:dark:aria-invalid:border-destructive/50 udi:dark:aria-invalid:ring-destructive/40',
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
