export function whole(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.floor(value));
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Split a cent total by ratios. The last part absorbs rounding so the parts sum exactly. */
export function splitCents(total: number, ratios: readonly number[]): number[] {
  const parts: number[] = [];
  let remaining = total;
  ratios.forEach((ratio, index) => {
    if (index === ratios.length - 1) {
      parts.push(remaining);
      return;
    }
    const share = Math.round(total * ratio);
    parts.push(share);
    remaining -= share;
  });
  return parts;
}
