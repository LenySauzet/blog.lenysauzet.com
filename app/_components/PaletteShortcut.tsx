'use client';

import { useSyncExternalStore } from 'react';

import { modifierLabel, platformOf } from '@/lib/commands/keys';

const never = () => () => {};

export function PaletteShortcut() {
  const modifier = useSyncExternalStore(
    never,
    () => modifierLabel(platformOf(navigator.userAgent)),
    () => modifierLabel('apple')
  );

  return <>{modifier}K</>;
}
