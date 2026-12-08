import React from 'react';
import { Box, SectionMessage, SectionMessageAction, Spinner, Stack, Text, xcss } from '@forge/react';

const centred = xcss({ padding: 'space.400' });

export function LoadingState({ label = 'Loading Cutover' }) {
  return (
    <Box xcss={centred}>
      <Stack space="space.100" alignInline="center">
        <Spinner size="large" label={label} />
        <Text color="color.text.subtle">{label}</Text>
      </Stack>
    </Box>
  );
}

export function ErrorNotice({ message, onRetry }) {
  return (
    <SectionMessage
      appearance="error"
      title="Cutover could not complete that"
      actions={onRetry ? [<SectionMessageAction key="retry" onClick={onRetry}>Retry</SectionMessageAction>] : []}
    >
      <Text>{message}</Text>
    </SectionMessage>
  );
}

export function Muted({ children }) {
  return <Text color="color.text.subtle">{children}</Text>;
}

