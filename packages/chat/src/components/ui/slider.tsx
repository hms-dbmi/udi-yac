import * as React from 'react';
import { Slider as SliderPrimitive } from '@base-ui/react/slider';

import { cn } from '@/lib/utils';

/** A horizontal slider in the design's Range Slider look (vertical is not styled). */
function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  ...props
}: SliderPrimitive.Root.Props) {
  const _values = React.useMemo(
    () => (Array.isArray(value) ? value : Array.isArray(defaultValue) ? defaultValue : [min, max]),
    [value, defaultValue, min, max],
  );

  return (
    <SliderPrimitive.Root
      className={cn('udi:w-full', className)}
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      thumbAlignment="edge"
      {...props}
    >
      <SliderPrimitive.Control className="udi:relative udi:flex udi:w-full udi:touch-none udi:items-center udi:select-none udi:data-disabled:opacity-50">
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="udi:relative udi:grow udi:overflow-hidden udi:rounded-lg udi:border udi:border-input udi:bg-secondary udi:select-none udi:h-6 udi:w-full"
        >
          {/* The design's range: Opacity/Primary50 over the background, between
              two bar handles. */}
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className="udi:bg-udi-primary-active udi:select-none"
          />
        </SliderPrimitive.Track>
        {Array.from({ length: _values.length }, (_, index) => (
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            key={index}
            className="udi:relative udi:block udi:shrink-0 udi:rounded-sm udi:bg-primary udi:transition-shadow udi:select-none udi:after:absolute udi:after:-inset-2 udi:hover:shadow-udi-focus udi:focus-visible:shadow-udi-focus udi:focus-visible:outline-hidden udi:active:shadow-udi-focus udi:disabled:pointer-events-none udi:disabled:opacity-50 udi:h-5 udi:w-1"
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

export { Slider };
