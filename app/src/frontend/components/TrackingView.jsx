import React from 'react';
import { ButtonGroup, Heading, LoadingButton, Stack, Text } from '@forge/react';
import { Muted } from './Notices';

export function TrackingView({ study, run, busy }) {
  return (
    <Stack space="space.200">
      <Stack space="space.050">
        <Heading size="medium">Waiting for the next protocol version</Heading>
        <Muted>
          Cutover is watching the protocol page. When a new version is published it compares it with the running version and
          prepares a draft plan for review.
        </Muted>
      </Stack>
      <ButtonGroup label="Protocol version actions">
        {study?.sample && (
          <LoadingButton appearance="primary" isLoading={busy === 'publishSampleAmendment'} onClick={() => run('publishSampleAmendment')}>
            Publish sample amendment v2.0
          </LoadingButton>
        )}
        <LoadingButton appearance={study?.sample ? 'default' : 'primary'} isLoading={busy === 'analyseLatest'} onClick={() => run('analyseLatest')}>
          Analyse latest version
        </LoadingButton>
      </ButtonGroup>
      {study?.sample && <Text size="small" color="color.text.subtle">The sample amendment edits the fictional protocol page.</Text>}
    </Stack>
  );
}
