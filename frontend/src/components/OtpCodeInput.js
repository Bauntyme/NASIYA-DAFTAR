'use client';

import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { onlyDigits } from '../lib/format';

function toSlots(code) {
  const digits = onlyDigits(code).slice(0, 6);
  return Array.from({ length: 6 }, (_, index) => digits[index] || '');
}

export default function OtpCodeInput({
  value = '',
  onChange,
  onComplete,
  disabled = false,
  hasError = false,
  autoFocus = true,
}) {
  const [slots, setSlots] = useState(() => toSlots(value));
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const inputRefs = useRef([]);
  const lastValueRef = useRef(onlyDigits(value).slice(0, 6));

  useEffect(() => {
    const normalized = onlyDigits(value).slice(0, 6);
    if (normalized !== lastValueRef.current) {
      lastValueRef.current = normalized;
      setSlots(toSlots(normalized));
    }
  }, [value]);

  useEffect(() => {
    if (!autoFocus || disabled) return;
    const timer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 120);
    return () => clearTimeout(timer);
  }, [autoFocus, disabled]);

  function focusSlot(index) {
    const safeIndex = Math.max(0, Math.min(5, index));
    inputRefs.current[safeIndex]?.focus();
  }

  function applySlots(nextSlots, shouldCheckComplete = false) {
    const joined = nextSlots.join('');
    const prevCode = lastValueRef.current;
    lastValueRef.current = joined;
    setSlots(nextSlots);
    onChange(joined);

    if (shouldCheckComplete && joined.length === 6 && joined !== prevCode && onComplete) {
      onComplete(joined);
    }
  }

  function handleChange(index, rawValue) {
    const digits = onlyDigits(rawValue);

    // Brauzer autofill yoki bir nechta raqam kiritilsa ketma-ket kataklarga joylaymiz
    if (digits.length > 1) {
      const nextSlots = digits.length >= 6 ? toSlots(digits) : [...slots];
      const startIndex = digits.length >= 6 ? 0 : index;
      const chars = digits.slice(0, 6 - startIndex).split('');

      if (digits.length < 6) {
        chars.forEach((char, offset) => {
          nextSlots[startIndex + offset] = char;
        });
      }

      const focusTarget = Math.min(startIndex + chars.length, 5);
      applySlots(nextSlots, true);
      focusSlot(focusTarget);
      return;
    }

    const nextSlots = [...slots];
    const singleDigit = digits.slice(-1);
    nextSlots[index] = singleDigit;
    applySlots(nextSlots, Boolean(singleDigit));

    if (singleDigit && index < 5) {
      focusSlot(index + 1);
    }
  }

  function handleKeyDown(index, event) {
    if (event.key === 'Backspace') {
      if (slots[index]) {
        event.preventDefault();
        const nextSlots = [...slots];
        nextSlots[index] = '';
        applySlots(nextSlots, false);
        return;
      }
      if (index > 0) {
        event.preventDefault();
        const nextSlots = [...slots];
        nextSlots[index - 1] = '';
        applySlots(nextSlots, false);
        focusSlot(index - 1);
      }
      return;
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      focusSlot(index - 1);
      return;
    }

    if (event.key === 'ArrowRight' && index < 5) {
      event.preventDefault();
      focusSlot(index + 1);
    }
  }

  function handlePaste(index, event) {
    event.preventDefault();
    const pasted = onlyDigits(event.clipboardData?.getData('text') || '');
    if (!pasted) return;

    const nextSlots = pasted.length >= 6 ? toSlots(pasted) : [...slots];
    if (pasted.length < 6) {
      pasted.split('').forEach((char, offset) => {
        if (index + offset < 6) {
          nextSlots[index + offset] = char;
        }
      });
    }

    const focusTarget = pasted.length >= 6 ? 5 : Math.min(index + pasted.length, 5);
    applySlots(nextSlots, true);
    focusSlot(focusTarget);
  }

  return (
    <div className="flex items-center justify-center gap-1.5 sm:gap-2">
      {slots.map((digit, index) => {
        const isFocused = focusedIndex === index;
        const isFilled = Boolean(digit);

        return (
          <div key={index} className="flex items-center gap-1.5 sm:gap-2">
            <motion.div
              animate={{
                scale: isFocused ? 1.06 : isFilled ? 1.02 : 1,
                y: isFocused ? -1 : 0,
              }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            >
              <input
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? 'one-time-code' : 'off'}
                aria-label={`Tasdiqlash kodining ${index + 1}-raqami`}
                disabled={disabled}
                value={digit}
                onFocus={(e) => {
                  setFocusedIndex(index);
                  e.target.select();
                }}
                onBlur={() => setFocusedIndex(-1)}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={(e) => handlePaste(index, e)}
                className={`h-12 w-10 rounded-xl border-2 text-center font-mono text-xl font-bold outline-none transition-colors disabled:opacity-50 sm:h-14 sm:w-12 sm:text-2xl ${
                  hasError
                    ? 'border-red-400 bg-red-50/70 text-red-700 focus:border-red-500 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300'
                    : isFocused
                    ? 'border-primary bg-white text-zinc-900 ring-4 ring-primary/15 dark:bg-zinc-900 dark:text-white'
                    : isFilled
                    ? 'border-primary/70 bg-emerald-50/40 text-zinc-900 dark:border-primary/70 dark:bg-emerald-950/25 dark:text-white'
                    : 'border-zinc-200 bg-white text-zinc-900 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:hover:border-zinc-700'
                }`}
              />
            </motion.div>

            {index === 2 && (
              <span
                aria-hidden="true"
                className="text-sm font-bold text-zinc-300 dark:text-zinc-700"
              >
                —
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
