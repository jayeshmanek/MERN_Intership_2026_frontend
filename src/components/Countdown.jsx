import { useEffect, useState } from 'react';

const getCountdown = (status, startTime, endTime) => {
  const now = Date.now();
  const target = status === 'Upcoming' ? new Date(startTime).getTime() : new Date(endTime).getTime();
  const diff = Math.max(0, target - now);

  const h = Math.floor(diff / (1000 * 60 * 60));
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);

  return `${h}h ${m}m ${s}s`;
};

export default function Countdown({ status, startTime, endTime }) {
  const [value, setValue] = useState(getCountdown(status, startTime, endTime));

  useEffect(() => {
    const id = setInterval(() => setValue(getCountdown(status, startTime, endTime)), 1000);
    return () => clearInterval(id);
  }, [status, startTime, endTime]);

  if (status === 'Ended') return <span className="muted">Auction ended</span>;
  return <span className="muted">{status === 'Upcoming' ? 'Starts in' : 'Ends in'}: {value}</span>;
}