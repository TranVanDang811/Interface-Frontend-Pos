import React, { useState, useEffect } from "react";
import { ClockIcon } from "@heroicons/react/24/solid";

export default function CurrentTimeBadge() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex items-center gap-2 font-mono text-xs sm:text-sm text-slate-200">
      <ClockIcon className="h-4 w-4 text-accent-300" />
      <span className="font-semibold">{currentTime.toLocaleString("vi-VN")}</span>
    </div>
  );
}
