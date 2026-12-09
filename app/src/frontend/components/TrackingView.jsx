import React from 'react';
import { Heading, Inline, LoadingButton, Stack, Text } from '@forge/react';
import { Muted } from './Notices';

export function TrackingView({ study, run, busy }) {
  return (
    <Stack space="space.200">
      <Stack space="space.050">
        <Heading size="medium">Waiting for the next protocol version</Heading>
        <Muted>When someone publishes a new version of the protocol page, Cutover compares it and drafts a plan for you to review.</Muted>
      </Stack>
      <Inline space="space.100">
        {study?.sample && (
          <LoadingButton appearance="primary" isLoading={busy === 'publishSampleAmendment'} onClick={() => run('publishSampleAmendment')}>
            Publish sample v2.0
          </LoadingButton>
        )}
        <LoadingButton appearance={study?.sample ? 'default' : 'primary'} isLoading={busy === 'analyseLatest'} onClick={() => run('analyseLatest')}>
          Check for a new version
        </LoadingButton>
      </Inline>
      {study?.sample && <Text size="small" color="color.text.subtle">This edits the sample protocol page.</Text>}
    </Stack>
  );
}
