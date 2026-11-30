import React from 'react';

const COLS = 10;
const ROWS = 6;
const TOTAL = COLS * ROWS;

export default function PageCurtain({ phase, delays }) {
  const classNames = ['page-curtain'];
  if (phase !== 'idle') classNames.push('is-active');
  if (phase === 'covering') classNames.push('is-covering');
  if (phase === 'solid') classNames.push('is-covering', 'is-solid');
  if (phase === 'revealing') classNames.push('is-revealing');

  return (
    <div className={classNames.join(' ')} aria-hidden="true">
      {Array.from({ length: TOTAL }, (_, idx) => (
        <span
          key={idx}
          className="curtain-block"
          style={{
            '--block-delay': `${delays[idx] || 0}ms`,
            ...(phase === 'reset' ? { transition: 'none', opacity: 0 } : {})
          }}
        />
      ))}
    </div>
  );
}
