import type { ComponentChildren } from 'preact';

export function Tag({ variant, children }: { variant: 'tentative' | 'participants' | 'status' | 'region'; children: ComponentChildren }) {
  return <span class={`tag tag-${variant}`}>{children}</span>;
}
