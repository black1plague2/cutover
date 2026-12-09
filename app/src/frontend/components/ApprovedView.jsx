import React, { useState } from 'react';
import { Button, Heading, Inline, LoadingButton, ProgressBar, SectionMessage, SectionMessageAction, Stack, Text } from '@forge/react';
import { ChangeText } from './ChangeText';
import { Dialog } from './Dialog';
import { Muted } from './Notices';
import { OpenTasks } from './OpenTasks';
import { ReadinessMatrix } from './ReadinessMatrix';
import { formatVersion, pluralise } from './format';

function WhatChanged({ changes }) {
  const [open, setOpen] = useState(false);
  return (
    <Stack space="space.100">
      <Inline>
        <Button appearance="subtle" onClick={() => setOpen((value) => !value)}>
          {`${open ? 'Hide' : 'Show'} what changed (${changes.length})`}
        </Button>
      </Inline>
      {open &&
        changes.map((change) => (
          <Stack key={change.id} space="space.050">
            <Text weight="bold">{[change.sectionTitle || change.section, change.location].filter(Boolean).join(', ')}</Text>
            <ChangeText before={change.before} after={change.after} kind={change.kind} location={change.location} />
          </Stack>
        ))}
    </Stack>
  );
}

function NewerVersion({ pageVersion, run, busy }) {
  const [confirming, setConfirming] = useState(false);
  const analyse = async () => {
    const result = await run('analyseLatest', { force: true });
    if (result) setConfirming(false);
  };
  return (
    <>
      <SectionMessage
        appearance="information"
        actions={[<SectionMessageAction key="analyse" onClick={() => setConfirming(true)}>Analyse now</SectionMessageAction>]}
      >
        <Text>{`A newer protocol version (page version ${pageVersion}) was published. It will be analysed when every site is cleared.`}</Text>
      </SectionMessage>
      <Dialog
        open={confirming}
        title="Analyse the newer version now?"
        onClose={() => setConfirming(false)}
        onConfirm={analyse}
        confirmLabel="Analyse now"
        loading={busy === 'analyseLatest'}
      >
        <Text>This starts a new draft amendment; the current cutover tasks in Jira stay as they are.</Text>
      </Dialog>
    </>
  );
}

export function ApprovedView({ board, creating, run, busy }) {
  const { amendment, study, planItems, readiness, summary } = board;
  const items = planItems ?? [];
  const total = summary?.total ?? readiness?.length ?? 0;
  const cleared = summary?.clearedCount ?? 0;
  const target = formatVersion(amendment?.toVersion);

  return (
    <Stack space="space.300">
      {study?.pendingPageVersion && <NewerVersion pageVersion={study.pendingPageVersion} run={run} busy={busy} />}
      {creating.pending && (
        <SectionMessage
          appearance={creating.stalled ? 'warning' : 'information'}
          title={creating.stalled ? 'Some tasks have not been created yet' : 'Creating tasks'}
          actions={creating.stalled ? [<SectionMessageAction key="retry" onClick={() => run('approvePlan')}>Retry creating tasks</SectionMessageAction>] : []}
        >
          <Text>{`${creating.created} of ${creating.total} tasks created in Jira.`}</Text>
        </SectionMessage>
      )}
      <Stack space="space.100">
        <Inline spread="space-between" alignBlock="center" shouldWrap>
          <Heading size="medium">{`${cleared} of ${pluralise(total, 'site')} cleared for ${target}`}</Heading>
          <LoadingButton isLoading={busy === 'refreshStatus'} onClick={() => run('refreshStatus')}>Refresh status</LoadingButton>
        </Inline>
        <ProgressBar value={total ? cleared / total : 0} />
      </Stack>
      <ReadinessMatrix readiness={readiness} items={items} sites={study?.sites} />
      <Muted>Visits are checked when their Jira issue has the label visit and a site label such as site-s01. A visit at a site that is not cleared shows a warning on the issue.</Muted>
      <Stack space="space.100">
        <Heading size="small">Open tasks</Heading>
        <OpenTasks items={items} />
      </Stack>
      {(amendment?.changes?.length ?? 0) > 0 ? <WhatChanged changes={amendment.changes} /> : <Muted>No changes recorded for this amendment.</Muted>}
    </Stack>
  );
}
