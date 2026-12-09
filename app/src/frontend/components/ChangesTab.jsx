import React from 'react';
import { DynamicTable, Select, Stack, Text } from '@forge/react';
import { ChangeText } from './ChangeText';
import { flagResult } from './flags';
import { Muted } from './Notices';
import { humanize } from './format';

const head = {
  cells: [
    { key: 'where', content: 'Where', width: 22 },
    { key: 'change', content: 'Change', width: 48 },
    { key: 'class', content: 'Type', width: 30 },
  ],
};

export function ChangesTab({ amendment, classes, run }) {
  const changes = amendment?.changes ?? [];
  const options = (classes ?? []).map((value) => ({ label: humanize(value), value }));

  const rows = changes.map((change) => ({
    key: change.id,
    cells: [
      {
        key: 'where',
        content: (
          <Stack space="space.0">
            <Text>{change.sectionTitle || change.section || 'Protocol'}</Text>
            {change.location && <Text size="small" color="color.text.subtle">{change.location}</Text>}
          </Stack>
        ),
      },
      { key: 'change', content: <ChangeText before={change.before} after={change.after} kind={change.kind} location={change.location} /> },
      {
        key: 'class',
        content: (
          <Stack space="space.050">
            <Select
              inputId={`class-${change.id}`}
              spacing="compact"
              options={options}
              value={options.find((option) => option.value === change.class) ?? null}
              onChange={async (option) => flagResult(await run('setChangeClass', { changeId: change.id, class: option.value }), 'Plan updated')}
            />
            <Text size="small" color="color.text.subtle">
              {change.classSource === 'user' ? 'Set by you' : change.ruleDescription || 'Default type'}
            </Text>
          </Stack>
        ),
      },
    ],
  }));

  return (
    <Stack space="space.100">
      <Muted>The type decides which tasks a change creates. Changing it updates the plan and keeps your edits.</Muted>
      <DynamicTable head={head} rows={rows} emptyView="No changes found between these protocol versions." label="Protocol changes" />
    </Stack>
  );
}
