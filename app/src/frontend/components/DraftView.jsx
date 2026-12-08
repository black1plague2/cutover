import React, { useState } from 'react';
import { Box, Inline, LoadingButton, Tab, TabList, TabPanel, Tabs, Text, Stack, xcss } from '@forge/react';
import { ChangesTab } from './ChangesTab';
import { Dialog } from './Dialog';
import { PlanTab } from './PlanTab';
import { PlaybookTab } from './PlaybookTab';
import { pluralise } from './format';

const footer = xcss({
  padding: 'space.200',
  borderStyle: 'solid',
  borderWidth: 'border.width',
  borderColor: 'color.border',
  borderRadius: 'border.radius',
  backgroundColor: 'elevation.surface.sunken',
});

export function DraftView({ board, run, busy }) {
  const [confirming, setConfirming] = useState(false);
  const { amendment, study, planItems, classes, gates, playbook } = board;
  const included = (planItems ?? []).filter((item) => !item.excluded);
  const siteCount = new Set(included.map((item) => item.siteId)).size;
  const changeCount = amendment?.changes?.length ?? 0;

  const approve = async () => {
    const result = await run('approvePlan');
    if (result) setConfirming(false);
  };

  return (
    <Stack space="space.200">
      <Tabs id="draft-tabs">
        <TabList>
          <Tab>Changes</Tab>
          <Tab>Plan</Tab>
          <Tab>Playbook</Tab>
        </TabList>
        <TabPanel>
          <Box paddingBlock="space.200"><ChangesTab amendment={amendment} classes={classes} run={run} /></Box>
        </TabPanel>
        <TabPanel>
          <Box paddingBlock="space.200"><PlanTab items={planItems ?? []} sites={study?.sites} run={run} busy={busy} /></Box>
        </TabPanel>
        <TabPanel>
          <Box paddingBlock="space.200"><PlaybookTab templates={playbook?.templates ?? []} gates={gates} run={run} busy={busy} /></Box>
        </TabPanel>
      </Tabs>
      <Box xcss={footer}>
        <Inline spread="space-between" alignBlock="center" shouldWrap>
          <Text>{`${pluralise(changeCount, 'change')} \u00b7 ${pluralise(included.length, 'task')} across ${pluralise(siteCount, 'site')}`}</Text>
          <LoadingButton appearance="primary" isDisabled={included.length === 0} onClick={() => setConfirming(true)}>
            Approve plan & create tasks
          </LoadingButton>
        </Inline>
      </Box>
      <Dialog
        open={confirming}
        title="Approve plan and create tasks?"
        onClose={() => setConfirming(false)}
        onConfirm={approve}
        confirmLabel={`Create ${pluralise(included.length, 'task')}`}
        loading={busy === 'approvePlan'}
      >
        <Text>
          {`Jira issues for ${pluralise(included.length, 'task')} will be created in this project (${study?.projectKey ?? ''}). Excluded tasks are dropped and the plan is locked once approved.`}
        </Text>
      </Dialog>
    </Stack>
  );
}
