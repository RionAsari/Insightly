import React from 'react';

interface OddsBarProps {
    yesPercent: number;
    noPercent: number;
    className?: string;
}

export function OddsBar({ yesPercent, noPercent, className = '' }: OddsBarProps) {
    // Ensure yesPercent + noPercent = 100, but handle edge cases smoothly
    const total = yesPercent + noPercent;
    const normalizedYes = total > 0 ? (yesPercent / total) * 100 : 50;
    const normalizedNo = total > 0 ? (noPercent / total) * 100 : 50;

    return (
        <div className={`space-y-3 ${className}`}>
            <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider">
                <span className="text-[#10B981]">Yes {Math.round(normalizedYes)}%</span>
                <span className="text-[#EF4444]">No {Math.round(normalizedNo)}%</span>
            </div>
            <div className="h-4 w-full bg-gray-100 rounded-full overflow-hidden flex shadow-inner">
                <div
                    className="bg-[#10B981] h-full transition-all duration-1000 ease-out"
                    style={{ width: `${normalizedYes}%` }}
                />
                <div
                    className="bg-[#EF4444] h-full transition-all duration-1000 ease-out"
                    style={{ width: `${normalizedNo}%` }}
                />
            </div>
        </div>
    );
}
