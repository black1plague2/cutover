import React from 'react';
import { Lozenge, Text } from '@forge/react';

/** One gate cell. Colour is kept for finished states only, so open work reads as plain text. */
export function GateState({ state, openCount }) {
  if (state === 'done') return <Lozenge appearance="success">Done</Lozenge>;
  if (state === 'open') return <Text>{openCount ? `${openCount} open` : 'Open'}</Text>;
  return <Text color="color.text.subtle">Not needed</Text>;
}

/** Site status: cleared for the target version or not yet. */
export function SiteStatus({ cleared }) {
  return cleared ? <Lozenge appearance="success" isBold>Cleared</Lozenge> : <Lozenge appearance="default">Not cleared</Lozenge>;
}
