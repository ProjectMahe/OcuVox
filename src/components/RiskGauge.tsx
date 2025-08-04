"use client";

import { useEffect, useState } from 'react';

interface RiskGaugeProps {
  value: number;
}

export function RiskGauge({ value }: RiskGaugeProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const animation = requestAnimationFrame(() => setDisplayValue(value));
    return () => cancelAnimationFrame(animation);
  }, [value]);

  const percentage = Math.min(Math.max(displayValue, 0), 100);
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getColor = (val: number) => {
    if (val < 40) return 'text-green-500';
    if (val < 70) return 'text-yellow-500';
    return 'text-red-500';
  };
  
  const getStrokeColor = (val: number) => {
    if (val < 40) return 'stroke-green-500';
    if (val < 70) return 'stroke-yellow-500';
    return 'stroke-red-500';
  };

  return (
    <div className="relative" style={{ width: '200px', height: '200px' }}>
      <svg className="w-full h-full" viewBox="0 0 200 200">
        <circle
          className="stroke-muted"
          strokeWidth="15"
          fill="transparent"
          r={radius}
          cx="100"
          cy="100"
        />
        <circle
          className={`transition-all duration-1000 ease-out ${getStrokeColor(percentage)}`}
          strokeWidth="15"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          fill="transparent"
          r={radius}
          cx="100"
          cy="100"
          transform="rotate(-90 100 100)"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-5xl font-bold ${getColor(percentage)}`}>
          {Math.round(percentage)}
        </span>
        <span className="text-lg text-muted-foreground">Risk Score</span>
      </div>
    </div>
  );
}
