import { forwardRef } from 'react';
import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

// The YAC v2 button (Figma "Buttons", 669:7465). Its types map onto shadcn's variants:
// text -> ghost, outline -> outline, emphasis -> default, icon / icon active -> ghost /
// outline at an icon size. Hover, focus and press are the design's overlays (see the
// `--color-udi-*` overlay tokens in index.css); press adds a 2px inner stroke.
const buttonVariants = cva(
  "udi:group/button udi:inline-flex udi:shrink-0 udi:items-center udi:justify-center udi:gap-1 udi:rounded-lg udi:border udi:border-transparent udi:bg-clip-padding udi:text-sm udi:font-medium udi:whitespace-nowrap udi:transition-colors udi:outline-none udi:select-none udi:disabled:pointer-events-none udi:disabled:text-udi-disabled udi:aria-invalid:border-destructive udi:aria-invalid:ring-3 udi:aria-invalid:ring-destructive/20 udi:dark:aria-invalid:border-destructive/50 udi:dark:aria-invalid:ring-destructive/40 udi:[&_svg]:pointer-events-none udi:[&_svg]:shrink-0 udi:[&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default:
          'udi:bg-primary udi:text-primary-foreground udi:hover:bg-udi-primary-hover udi:focus-visible:bg-udi-primary-active udi:active:bg-udi-primary-active udi:active:inset-ring-2 udi:active:inset-ring-udi-primary-pressed udi:disabled:bg-udi-primary-disabled',
        outline:
          'udi:border-input udi:bg-background udi:hover:bg-udi-surface-hover udi:focus-visible:bg-udi-surface-active udi:active:bg-udi-surface-active udi:active:inset-ring-1 udi:active:inset-ring-input udi:aria-expanded:bg-udi-surface-hover udi:dark:bg-input/30',
        secondary:
          'udi:bg-secondary udi:text-secondary-foreground udi:hover:bg-udi-secondary-hover udi:focus-visible:bg-udi-overlay-strong udi:active:bg-udi-overlay-strong udi:aria-expanded:bg-udi-secondary-hover',
        ghost:
          'udi:hover:bg-udi-overlay udi:focus-visible:bg-udi-overlay-strong udi:active:bg-udi-overlay-strong udi:active:inset-ring-2 udi:active:inset-ring-input udi:aria-expanded:bg-udi-overlay',
        destructive:
          'udi:bg-destructive/10 udi:text-destructive udi:hover:bg-destructive/20 udi:focus-visible:border-destructive/40 udi:focus-visible:ring-3 udi:focus-visible:ring-destructive/20 udi:dark:bg-destructive/20 udi:dark:hover:bg-destructive/30 udi:dark:focus-visible:ring-destructive/40',
        link: 'udi:text-primary udi:underline-offset-4 udi:hover:underline udi:focus-visible:underline',
      },
      size: {
        default: 'udi:h-9 udi:px-2',
        xs: "udi:h-6 udi:px-1.5 udi:text-xs udi:[&_svg:not([class*='size-'])]:size-3.5",
        sm: "udi:h-8 udi:px-2 udi:text-xs udi:[&_svg:not([class*='size-'])]:size-4",
        lg: 'udi:h-10 udi:px-3',
        icon: 'udi:size-9',
        'icon-xs': "udi:size-6 udi:[&_svg:not([class*='size-'])]:size-4",
        'icon-sm': 'udi:size-8',
        'icon-lg': 'udi:size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

// forwardRef is required so Base UI's render-prop composition (e.g.
// `<DialogPrimitive.Close render={<Button ... />}>`) can attach a ref to
// this component on React 18. Without it, React 18 logs
// "Function components cannot be given refs" and the trigger ref never
// reaches Floating UI, which causes dropdowns to render at (0,0) with
// opacity 0 instead of anchored to their trigger.
// Once HuBMAP updates to react 19, we can remove forwardRef and just export a normal function component again.
type ButtonProps = ButtonPrimitive.Props & VariantProps<typeof buttonVariants>;

const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = 'default', size = 'default', ...props },
  ref,
) {
  return (
    <ButtonPrimitive
      ref={ref}
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
});

export { Button, buttonVariants };
