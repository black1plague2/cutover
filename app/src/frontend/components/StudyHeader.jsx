import React, { useState } from 'react';
import { Button, Heading, Inline, Link, Lozenge, Stack, Text } from '@forge/react';
import { Dialog } from './Dialog';
import { Muted } from './Notices';
import { formatVersion } from './format';

export function StudyHeader({ study, amendment, run, busy }) {
  const [confirming, setConfirming] = useState(false);
  if (!study) return null;
  const version = amendment ? `${formatVersion(amendment.fromVersion)} to ${formatVersion(amendment.toVersion)}` : formatVersion(study.activeVersion);

  const reset = async () => {
    await run('resetStudy');
    setConfirming(false);
  };

  return (
    <Stack space="space.050">
      <Inline spread="space-between" alignBlock="center" shouldWrap>
        <Inline space="space.150" alignBlock="center" shouldWrap>
          <Heading size="large">{study.name}</Heading>
          {version && <Lozenge appearance="information">{version}</Lozenge>}
          {study.sample && <Lozenge appearance="default">Sample data</Lozenge>}
        </Inline>
        <Button appearance="subtle" onClick={() => setConfirming(true)}>Reset study</Button>
      </Inline>
      <Inline space="space.100" alignBlock="center" shouldWrap>
        <Muted>Protocol page</Muted>
        {study.pageUrl ? <Link href={study.pageUrl} openNewTab>{study.pageTitle || 'Open protocol page'}</Link> : <Text>{study.pageTitle}</Text>}
        {study.sample && <Muted>Sample data is fictional.</Muted>}
      </Inline>
      <Dialog
        open={confirming}
        title="Reset this study?"
        onClose={() => setConfirming(false)}
        onConfirm={reset}
        confirmLabel="Reset study"
        confirmAppearance="danger"
        loading={busy === 'resetStudy'}
      >
        <Text>
          This deletes the study, its amendments and plan from Cutover for this project, and clears the visit flags. Jira issues and the
          protocol page stay as they are.
        </Text>
      </Dialog>
    </Stack>
  );
}
