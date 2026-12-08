import { modifierLabel, platformOf } from '@/lib/commands/keys';

import type { IslandState } from '../types';

export const hint: IslandState = {
  id: 'hint',
  when: ({ hovered }) => hovered,
  render: () => (
    <span className="w-full px-3 text-center font-mono text-xs leading-none whitespace-nowrap text-subtle-foreground">
      <span className="pointer-coarse:hidden">
        Click or {modifierLabel(platformOf(navigator.userAgent))}K for commands
      </span>
      <span className="pointer-fine:hidden">Tap for commands</span>
    </span>
  ),
};
