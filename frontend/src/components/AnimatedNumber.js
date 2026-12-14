'use client';

import { animate } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { formatMoney, formatMoneyInput } from '../lib/format';

export default function AnimatedNumber({ value = 0, mode = 'money', suffix = '' }) {
  const target = Math.round(Number(value || 0));
  const [display, setDisplay] = useState(target);
  const prevRef = useRef(target);

  useEffect(() => {
    const start = prevRef.current;
    if (start === target) return undefined;

    const controls = animate(start, target, {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      onUpdate(latest) {
        setDisplay(Math.round(latest));
      },
      onComplete() {
        prevRef.current = target;
      },
    });

    prevRef.current = target;
    return () => controls.stop();
  }, [target]);

  if (mode === 'money') {
    return <span>{formatMoney(display)}</span>;
  }

  return (
    <span>
      {formatMoneyInput(Math.abs(display)) || '0'}
      {suffix}
    </span>
  );
}
