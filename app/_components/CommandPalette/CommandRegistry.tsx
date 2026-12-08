'use client';

import { HugeiconsIcon } from '@hugeicons/react';

import {
  CommandEmpty,
  CommandGroup,
  CommandHint,
  CommandItem,
  CommandShortcut,
} from '@/components/ui/command';
import { keyLabel, modifierLabel, platformOf } from '@/lib/commands/keys';
import { GROUPS, type Command } from '@/lib/commands/types';

import { FadingList } from './FadingList';

/** What cmdk matches and addresses a row by, not its rendered children. */
export const commandValue = (command: Command) =>
  [command.label, ...(command.keywords ?? [])].join(' ');

interface CommandRegistryProps {
  recommended: Command[];
  commands: Command[];
  onRun: (command: Command) => void;
  onPointDisabled: (value: string) => void;
}

export function CommandRegistry({
  recommended,
  commands,
  onRun,
  onPointDisabled,
}: CommandRegistryProps) {
  const modifier = modifierLabel(platformOf(navigator.userAgent));

  const row = (command: Command) => {
    const value = commandValue(command);

    return (
      <CommandItem
        key={command.id}
        value={value}
        disabled={command.disabled}
        onPointerEnter={command.disabled ? () => onPointDisabled(value) : undefined}
        onSelect={() => onRun(command)}
      >
        <HugeiconsIcon icon={command.icon} strokeWidth={2} />
        {command.label}
        {command.hint && <CommandHint>{command.hint}</CommandHint>}
        {command.shortcut && (
          <CommandShortcut className="pointer-coarse:hidden">
            {modifier}
            {keyLabel(command.shortcut)}
          </CommandShortcut>
        )}
      </CommandItem>
    );
  };

  return (
    <FadingList>
      <CommandEmpty>Nothing matches that.</CommandEmpty>

      {recommended.length > 0 && (
        <CommandGroup heading="Recommended">{recommended.map(row)}</CommandGroup>
      )}

      {GROUPS.map((group) => {
        const inGroup = commands.filter((command) => command.group === group);
        if (!inGroup.length) return null;

        return (
          <CommandGroup key={group} heading={group}>
            {inGroup.map(row)}
          </CommandGroup>
        );
      })}
    </FadingList>
  );
}
