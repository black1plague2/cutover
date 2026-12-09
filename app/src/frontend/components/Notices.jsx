import React from 'react';
import { Box, SectionMessage, SectionMessageAction, Spinner, Stack, Text, xcss } from '@forge/react';

const centred = xcss({ padding: 'space.400' });

export function LoadingState({ label = 'Loading Cutover', size = 'large' }) {
  return (
    <Box xcss={centred}>
      <Stack space="space.100" alignInline="center">
        <Spinner size={size} label={label} />
        <Text color="color.text.subtle">{label}</Text>
      </Stack>
    </Box>
  );
}

export function ErrorNotice({ message, onRetry }) {
  return (
    <SectionMessage
      appearance="error"
      title="That did not work"
      actions={onRetry ? [<SectionMessageAction key="retry" onClick={onRetry}>Reload board</SectionMessageAction>] : []}
    >
      <Text>{message}</Text>
    </SectionMessage>
  );
}

export function Muted({ children }) {
  return <Text color="color.text.subtle">{children}</Text>;
}

