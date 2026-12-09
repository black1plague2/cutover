import React from 'react';
import ForgeReconciler, { Box, Stack, xcss } from '@forge/react';
import { ApprovedView } from './components/ApprovedView';
import { DraftView } from './components/DraftView';
import { ErrorContext } from './components/Dialog';
import { ErrorNotice, LoadingState } from './components/Notices';
import { SetupView } from './components/SetupView';
import { StudyHeader } from './components/StudyHeader';
import { TrackingView } from './components/TrackingView';
import { useBoard } from './components/useBoard';

const page = xcss({ paddingBlock: 'space.200' });

function Screen({ board, creating, run, busy }) {
  switch (board.state) {
    case 'tracking':
      return <TrackingView study={board.study} run={run} busy={busy} />;
    case 'draft':
      return <DraftView board={board} run={run} busy={busy} />;
    case 'approved':
      return <ApprovedView board={board} creating={creating} run={run} busy={busy} />;
    default:
      return <SetupView run={run} busy={busy} />;
  }
}

function App() {
  const { board, error, busy, run, creating } = useBoard();
  if (!board) {
    return error ? <ErrorNotice message={error} onRetry={() => run('getBoard')} /> : <LoadingState />;
  }
  return (
    <ErrorContext.Provider value={error}>
    <Box xcss={page}>
      <Stack space="space.300">
        {error && <ErrorNotice message={error} onRetry={() => run('getBoard')} />}
        {board.state !== 'empty' && <StudyHeader study={board.study} amendment={board.amendment} run={run} busy={busy} />}
        <Screen board={board} creating={creating} run={run} busy={busy} />
      </Stack>
    </Box>
    </ErrorContext.Provider>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
