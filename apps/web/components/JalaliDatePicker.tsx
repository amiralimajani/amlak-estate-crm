'use client';

import { useEffect, useRef, useState } from 'react';
import {
  daysInMonth,
  firstWeekdayOffset,
  formatJalali,
  isoToJalali,
  JALALI_MONTHS,
  toIsoDate,
  todayJalali,
  WEEK_DAYS,
} from '@/lib/jalali';

/** انتخابگر تاریخ شمسی با تقویم ماهانه */
export function JalaliDatePicker({
  value,
  onChange,
  placeholder = 'انتخاب تاریخ',
  id,
  disabled,
}: {
  value: string;
  onChange: (iso: string) => void;
  placeholder?: string;
  id?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const start = value ? isoToJalali(value) : todayJalali();
  const [view, setView] = useState({ jy: start.jy, jm: start.jm });

  useEffect(() => {
    if (!value) return;
    const parsed = isoToJalali(value);
    setView({ jy: parsed.jy, jm: parsed.jm });
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const handler = (event: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const selected = value ? isoToJalali(value) : null;
  const length = daysInMonth(view.jy, view.jm);
  const offset = firstWeekdayOffset(view.jy, view.jm);

  const shift = (delta: number) => {
    let jm = view.jm + delta;
    let jy = view.jy;
    if (jm < 1) {
      jm = 12;
      jy -= 1;
    }
    if (jm > 12) {
      jm = 1;
      jy += 1;
    }
    setView({ jy, jm });
  };

  return (
    <div className="relative" ref={boxRef}>
      <button
        type="button"
        id={id}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className="input flex items-center justify-between gap-2 text-right"
      >
        <span className={value ? '' : 'text-slate-400'}>{value ? formatJalali(value) : placeholder}</span>
        <span aria-hidden className="text-slate-400">
          📅
        </span>
      </button>

      {open && (
        <div className="absolute z-40 mt-1 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <button type="button" className="btn btn-ghost !px-2 !py-1" onClick={() => shift(-1)}>
              ‹
            </button>
            <div className="text-xs font-semibold">
              {JALALI_MONTHS[view.jm - 1]} {view.jy}
            </div>
            <button type="button" className="btn btn-ghost !px-2 !py-1" onClick={() => shift(1)}>
              ›
            </button>
          </div>

          <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[11px] text-slate-400">
            {WEEK_DAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {Array.from({ length: offset }).map((_, index) => (
              <span key={`empty-${index}`} />
            ))}
            {Array.from({ length: length }, (_, index) => index + 1).map((day) => {
              const isSelected =
                selected && selected.jy === view.jy && selected.jm === view.jm && selected.jd === day;
              const today = todayJalali();
              const isToday = today.jy === view.jy && today.jm === view.jm && today.jd === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => {
                    onChange(toIsoDate(view.jy, view.jm, day));
                    setOpen(false);
                  }}
                  className={`h-8 rounded-lg text-xs transition ${
                    isSelected
                      ? 'bg-[var(--brand)] text-white'
                      : isToday
                        ? 'bg-slate-100 font-semibold'
                        : 'hover:bg-slate-50'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px]">
            <button
              type="button"
              className="text-[var(--brand)] hover:underline"
              onClick={() => {
                const today = todayJalali();
                onChange(toIsoDate(today.jy, today.jm, today.jd));
                setOpen(false);
              }}
            >
              امروز
            </button>
            <button
              type="button"
              className="text-slate-500 hover:underline"
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
            >
              پاک کردن
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
