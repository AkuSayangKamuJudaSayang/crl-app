'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export default function ChartTooltip({ id, className, x, y, onDismiss, children }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const node = ref.current;
    const { offsetWidth: width, offsetHeight: height } = node;
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;
    const gap = 12;
    const edge = 8;
    const left = x + width + gap <= viewportWidth - edge ? x + gap : x - width - gap;
    const top = y + height + gap <= viewportHeight - edge ? y + gap : y - height - gap;
    node.style.left = `${Math.max(edge, Math.min(left, viewportWidth - width - edge))}px`;
    node.style.top = `${Math.max(edge, Math.min(top, viewportHeight - height - edge))}px`;
    node.style.visibility = 'visible';
  }, [x, y, children]);

  useEffect(() => {
    const onKey = event => { if (event.key === 'Escape') onDismiss(); };
    window.addEventListener('scroll', onDismiss, true);
    window.addEventListener('resize', onDismiss);
    window.addEventListener('blur', onDismiss);
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onDismiss, true);
      window.removeEventListener('resize', onDismiss);
      window.removeEventListener('blur', onDismiss);
      document.removeEventListener('keydown', onKey);
    };
  }, [onDismiss]);

  return createPortal(<div ref={ref} id={id} role="tooltip" className={className}>{children}</div>, document.body);
}
