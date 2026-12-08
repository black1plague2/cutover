import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Inline, Link, Lozenge, Stack } from '@forge/react';
import { invoke } from '@forge/bridge';
import { Muted } from './components/Notices';
import { formatVersion } from './components/format';

function statusOf(status) {
  if (status.amendmentState === 'draft') return { text: 'amendment draft', appearance: 'moved' };
  if (status.amendmentState === 'approved') {
    return { text: `${status.sitesCleared} of ${status.sitesTotal} sites cleared`, appearance: status.sitesCleared === status.sitesTotal ? 'success' : 'inprogress' };
  }
  return { text: 'tracked', appearance: 'default' };
}

function App() {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    invoke('getPageStatus')
      .then((result) => setStatus(result?.error ? { tracked: false } : result))
      .catch(() => setStatus({ tracked: false }));
  }, []);

  if (!status) return <Muted>Checking Cutover</Muted>;
  if (!status.tracked) return <Lozenge appearance="default">not tracked</Lozenge>;
  if (status.restricted) return <Muted>Tracked by Cutover in a Jira project you can't open.</Muted>;
  const { text, appearance } = statusOf(status);
  const label = [formatVersion(status.versionLabel), text].filter(Boolean).join(' \u00b7 ');
  return (
    <Stack space="space.050">
      <Inline space="space.100" alignBlock="center">
        <Lozenge appearance={appearance}>{label}</Lozenge>
      </Inline>
      {status.projectUrl && <Link href={status.projectUrl}>Open Cutover board</Link>}
    </Stack>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
