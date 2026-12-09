import React from 'react';
import { Stack, Strong, Text } from '@forge/react';
import { diffWords, soaCellSentence } from './format';

function Parts({ parts }) {
  return parts.map((part, index) => (part.changed ? <Strong key={index}>{part.text}</Strong> : part.text));
}

/** Before and after text for one change, with the differing words in bold. */
export function ChangeText({ before, after, kind, location }) {
  const sentence = soaCellSentence({ kind, location, before, after });
  if (sentence) return <Text>{sentence}</Text>;
  const hasBefore = Boolean(before && String(before).trim());
  const hasAfter = Boolean(after && String(after).trim());
  if (!hasBefore && !hasAfter) return <Text color="color.text.subtle">No text recorded</Text>;
  if (!hasBefore) return <Text>{`Added: ${after}`}</Text>;
  if (!hasAfter) return <Text>{`Removed: ${before}`}</Text>;
  const diff = diffWords(before, after);
  return (
    <Stack space="space.050">
      <Text color="color.text.subtle"><Parts parts={diff.before} /></Text>
      <Text>{'\u2192 '}<Parts parts={diff.after} /></Text>
    </Stack>
  );
}
