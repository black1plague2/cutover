import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Inline, Link, Lozenge, SectionMessage, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';
import { ChangeText } from './components/ChangeText';
import { LoadingState, Muted } from './components/Notices';
import { formatDate, formatVersion, humanize } from './components/format';

function VisitGate({ gate }) {
  const target = formatVersion(gate.targetVersion);
  if (!gate.amendmentApproved) return <Muted>No approved amendment yet, so no site gates apply.</Muted>;
  if (!gate.blocked) {
    return (
      <SectionMessage appearance="success" title={`Site ${gate.siteId} is cleared for protocol ${target}`}>
        <Text>All gates for this site are done.</Text>
      </SectionMessage>
    );
  }
  return (
    <SectionMessage appearance="error" title={`Site ${gate.siteId} is not cleared for protocol ${target}`}>
      <Stack space="space.100">
        <Inline space="space.100" shouldWrap>
          {(gate.openGates ?? []).map((name) => (
            <Lozenge key={name} appearance="moved">{`${humanize(name)} open`}</Lozenge>
          ))}
        </Inline>
        {(gate.blockingTasks ?? []).map((task) => (
          <Link key={task.issueKey} href={`/browse/${task.issueKey}`}>{`${task.issueKey} ${task.summary ?? ''}`.trim()}</Link>
        ))}
      </Stack>
    </SectionMessage>
  );
}

function TaskGate({ gate }) {
  const { item, amendment, changes = [] } = gate;
  return (
    <Stack space="space.150">
      <Inline space="space.100" alignBlock="center" shouldWrap>
        <Lozenge appearance="default">{humanize(item?.gate)}</Lozenge>
        <Lozenge appearance="information">{`Site ${item?.siteId ?? ''}`.trim()}</Lozenge>
        <Lozenge appearance={item?.done ? 'success' : 'moved'}>{item?.done ? 'Done' : 'Open'}</Lozenge>
        <Muted>{`Due ${formatDate(item?.dueDate)}`}</Muted>
      </Inline>
      <Muted>{`Part of the cutover from ${formatVersion(amendment?.fromVersion)} to ${formatVersion(amendment?.toVersion)}.`}</Muted>
      {changes.map((change) => (
        <Stack key={change.id} space="space.050">
          <Text weight="bold">{[change.sectionTitle || change.section, change.location].filter(Boolean).join(', ')}</Text>
          <ChangeText before={change.before} after={change.after} kind={change.kind} location={change.location} />
        </Stack>
      ))}
    </Stack>
  );
}

function App() {
  const [gate, setGate] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    invoke('getIssueGate')
      .then((result) => (result?.error ? setFailed(true) : setGate(result)))
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <Muted>Cutover could not read this issue. Reload the page to try again.</Muted>;
  if (!gate) return <LoadingState label="Checking site gate" />;
  if (!gate.applies) return <Muted>Not a Cutover task or visit.</Muted>;
  return gate.kind === 'visit' ? <VisitGate gate={gate} /> : <TaskGate gate={gate} />;
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
