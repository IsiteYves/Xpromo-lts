"use client";

import * as SliderPrimitive from "@radix-ui/react-slider";
import * as React from "react";

import { cn } from "@/lib/utils";

const Slider = React.forwardRef<
    React.ElementRef<typeof SliderPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, ...props }, ref) => (
    <SliderPrimitive.Root
        ref={ref}
        className={cn(
            "relative flex w-full touch-none select-none items-center data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col data-[disabled]:opacity-50",
            className,
        )}
        {...props}
    >
        <SliderPrimitive.Track className="relative h-2 grow overflow-hidden rounded-full bg-gray-200 data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-2">
            <SliderPrimitive.Range className="absolute h-full bg-[#05172d] data-[orientation=vertical]:w-full" />
        </SliderPrimitive.Track>
        {props.value?.map((_, index) => (
            <SliderPrimitive.Thumb
                key={index}
                className="block h-4 w-4 rounded-full border-2 border-[#05172d] bg-white shadow transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#05172d] focus-visible:ring-offset-2 data-[disabled]:cursor-not-allowed"
            />
        ))}
    </SliderPrimitive.Root>
));
Slider.displayName = SliderPrimitive.Root.displayName;

export { Slider };

