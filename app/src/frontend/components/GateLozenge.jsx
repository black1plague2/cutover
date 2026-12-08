import React from 'react';
import { Lozenge } from '@forge/react';
import { formatVersion } from './format';

/** One gate cell: done, open (with a count when known) or not applicable. */
export function GateState({ state, openCount }) {
  if (state === 'done') return <Lozenge appearance="success">Done</Lozenge>;
  if (state === 'open') return <Lozenge appearance="moved">{openCount ? `Open (${openCount})` : 'Open'}</Lozenge>;
  return <Lozenge appearance="default">n/a</Lozenge>;
}

/** Site status: cleared for the target version, or still running the old one. */
export function SiteStatus({ cleared, runningVersion, targetVersion }) {
  return cleared ? (
    <Lozenge appearance="success" isBold>{`Cleared for ${formatVersion(targetVersion)}`}</Lozenge>
  ) : (
    <Lozenge appearance="removed">{`Running ${formatVersion(runningVersion)}`}</Lozenge>
  );
}
