import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Inline, Link, Lozenge, SectionMessage, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';
import { ChangeText } from './components/ChangeText';
import { LoadingState, Muted } from './components/Notices';
import { formatDate, formatVersion, humanize } from './components/format';

function VisitGate({ gate }) {
  const target = formatVersion(gate.targetVersion);
  if (!gate.amendmentApproved) return <Muted>No plan is approved yet, so this visit is not checked.</Muted>;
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
        <Text>{`Still open: ${(gate.openGates ?? []).map(humanize).join(', ')}`}</Text>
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
        <Text weight="medium">{`${humanize(item?.gate)} for site ${item?.siteId ?? ''}`.trim()}</Text>
        <Lozenge appearance={item?.done ? 'success' : 'default'}>{item?.done ? 'Done' : 'Open'}</Lozenge>
        <Muted>{`Due ${formatDate(item?.dueDate)}`}</Muted>
      </Inline>
      <Muted>{`Needed to move from ${formatVersion(amendment?.fromVersion)} to ${formatVersion(amendment?.toVersion)}.`}</Muted>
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

  if (failed) return <Muted>Cutover could not read this issue. Reload the page.</Muted>;
  if (!gate) return <LoadingState label="Checking site" size="medium" />;
  if (!gate.applies) return <Muted>Cutover does not track this issue.</Muted>;
  return gate.kind === 'visit' ? <VisitGate gate={gate} /> : <TaskGate gate={gate} />;
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
