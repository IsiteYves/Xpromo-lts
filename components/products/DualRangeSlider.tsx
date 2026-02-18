'use client';

import { useState, useEffect, useRef } from 'react';
import { Slider } from '@/components/ui/slider';

interface DualRangeSliderProps {
    min: number;
    max: number;
    value: [number, number];
    onChange: (value: [number, number]) => void;
}

const MIN_GAP_PERCENT = 3;

export function DualRangeSlider({ min, max, value, onChange }: DualRangeSliderProps) {
    const [internalValue, setInternalValue] = useState<[number, number]>(value);
    const previousValueRef = useRef<[number, number]>(value);

    useEffect(() => {
        setInternalValue(value);
        previousValueRef.current = value;
    }, [value]);

    const minGapValue = Math.max(1, Math.round(((max - min) * MIN_GAP_PERCENT) / 100));

    const handleValueChange = (newValue: number[]) => {
        if (newValue.length !== 2) return;

        const [newMin, newMax] = newValue;
        const [prevMin, prevMax] = previousValueRef.current;

        let constrainedMin = newMin;
        let constrainedMax = newMax;

        if (newMax - newMin < minGapValue) {
            if (newMin < prevMin) {
                constrainedMin = Math.max(min, newMax - minGapValue);
                constrainedMax = newMax;
            } else {
                constrainedMin = newMin;
                constrainedMax = Math.min(max, newMin + minGapValue);
            }
        }

        const constrained = [constrainedMin, constrainedMax] as [number, number];
        setInternalValue(constrained);
        previousValueRef.current = constrained;
        onChange(constrained);
    };

    return (
        <div className="w-full">
            <Slider
                min={min}
                max={max}
                step={1}
                value={internalValue}
                onValueChange={handleValueChange}
                className="w-full"
            />
        </div>
    );
}
