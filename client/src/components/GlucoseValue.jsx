import { TARGET_RANGE } from '@sweety/shared';

function levelFor(value) {
  if (value < TARGET_RANGE.low) return 'low';
  if (value > TARGET_RANGE.high) return 'high';
  return 'normal';
}

export default function GlucoseValue({ value }) {
  const level = levelFor(value);
  return (
    <span className={`glucose glucose--${level}`} title={level === 'normal' ? undefined : level}>
      {value}
    </span>
  );
}
