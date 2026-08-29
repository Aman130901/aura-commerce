import React, { useState, useEffect } from 'react';
import { Zap, Flame, Clock } from 'lucide-react';

interface FlashSaleTimerProps {
  endsAt?: string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
}

export const FlashSaleTimer: React.FC<FlashSaleTimerProps> = ({
  endsAt,
  size = 'sm',
  showIcon = true,
  className = ''
}) => {
  const [targetTime, setTargetTime] = useState<number>(() => {
    if (endsAt) {
      const parsed = new Date(endsAt).getTime();
      if (!isNaN(parsed) && parsed > Date.now()) {
        return parsed;
      }
    }
    return Date.now() + 16 * 3600 * 1000 + 30 * 60 * 1000;
  });

  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false
  });

  useEffect(() => {
    const calculateTime = () => {
      const now = Date.now();
      const difference = targetTime - now;

      if (difference <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0, isExpired: true });
        return;
      }

      const totalSeconds = Math.floor(difference / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      setTimeLeft({ hours, minutes, seconds, isExpired: false });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [targetTime]);

  if (size === 'sm') {
    return (
      <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 text-white text-[11px] font-bold shadow-xs tracking-wide ${className}`}>
        {showIcon && <Zap className="w-3 h-3 fill-white animate-pulse" />}
        <span className="font-mono">
          {String(timeLeft.hours).padStart(2, '0')}h {String(timeLeft.minutes).padStart(2, '0')}m {String(timeLeft.seconds).padStart(2, '0')}s
        </span>
      </div>
    );
  }

  if (size === 'lg') {
    return (
      <div className={`flex flex-col sm:flex-row items-start sm:items-center gap-3 p-4 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-transparent border border-amber-500/30 rounded-2xl ${className}`}>
        <div className="flex items-center gap-2 text-amber-700">
          <div className="p-2 bg-amber-500 text-white rounded-xl shadow-xs">
            <Flame className="w-5 h-5 animate-bounce" />
          </div>
          <div>
            <div className="font-extrabold text-sm text-neutral-900">Flash Sale Active</div>
            <div className="text-xs text-neutral-600">Limited time promotional discount ends in:</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-sm sm:text-base ml-auto">
          <div className="bg-neutral-900 text-white px-3 py-1.5 rounded-xl font-bold shadow-md">
            {String(timeLeft.hours).padStart(2, '0')}
            <span className="text-[10px] text-amber-400 block font-normal text-center leading-none mt-0.5">HOURS</span>
          </div>
          <span className="text-neutral-400 font-bold">:</span>
          <div className="bg-neutral-900 text-white px-3 py-1.5 rounded-xl font-bold shadow-md">
            {String(timeLeft.minutes).padStart(2, '0')}
            <span className="text-[10px] text-amber-400 block font-normal text-center leading-none mt-0.5">MINS</span>
          </div>
          <span className="text-neutral-400 font-bold">:</span>
          <div className="bg-neutral-900 text-amber-400 px-3 py-1.5 rounded-xl font-bold shadow-md border border-amber-500/40">
            {String(timeLeft.seconds).padStart(2, '0')}
            <span className="text-[10px] text-neutral-400 block font-normal text-center leading-none mt-0.5">SECS</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 bg-amber-500/15 border border-amber-500/30 text-amber-900 rounded-xl text-xs font-semibold ${className}`}>
      {showIcon && <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />}
      <span>Flash Sale Ends:</span>
      <span className="font-mono font-bold text-neutral-900">
        {String(timeLeft.hours).padStart(2, '0')}h : {String(timeLeft.minutes).padStart(2, '0')}m : {String(timeLeft.seconds).padStart(2, '0')}s
      </span>
    </div>
  );
};
