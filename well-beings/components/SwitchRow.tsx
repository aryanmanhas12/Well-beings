"use client";

import { useId } from "react";

/**
 * A setting that is on or off. The whole row is the switch, so what a thumb
 * has to find is the sentence, not a 46 by 28 pill beside it.
 */
export function SwitchRow({ label, hint, on, onChange }: { label: string; hint?: string; on: boolean; onChange: () => void }) {
  const id = useId();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-labelledby={`${id}l`}
      aria-describedby={hint ? `${id}h` : undefined}
      onClick={onChange}
      className="switch-row"
    >
      <span className="switch" data-on={on} aria-hidden="true">
        <span className="switch-knob" />
      </span>
      <span>
        <span id={`${id}l`} className="switch-label">
          {label}
        </span>
        {hint && (
          <span id={`${id}h`} className="switch-hint">
            {hint}
          </span>
        )}
      </span>
    </button>
  );
}
