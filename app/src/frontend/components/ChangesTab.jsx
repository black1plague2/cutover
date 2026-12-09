import React from 'react';
import { DynamicTable, Inline, Select, Stack, Text, Tooltip } from '@forge/react';
import { ChangeText } from './ChangeText';
import { Muted } from './Notices';
import { humanize } from './format';

const head = {
  cells: [
    { key: 'section', content: 'Section', width: 16 },
    { key: 'location', content: 'Location', width: 14 },
    { key: 'change', content: 'Before and after', width: 40 },
    { key: 'class', content: 'Class', width: 30 },
  ],
};

export function ChangesTab({ amendment, classes, run }) {
  const changes = amendment?.changes ?? [];
  const options = (classes ?? []).map((value) => ({ label: humanize(value), value }));

  const rows = changes.map((change) => ({
    key: change.id,
    cells: [
      { key: 'section', content: <Text>{change.sectionTitle || change.section || '-'}</Text> },
      { key: 'location', content: <Text>{change.location || '-'}</Text> },
      { key: 'change', content: <ChangeText before={change.before} after={change.after} kind={change.kind} location={change.location} /> },
      {
        key: 'class',
        content: (
          <Stack space="space.050">
            <Select
              inputId={`class-${change.id}`}
              options={options}
              value={options.find((option) => option.value === change.class) ?? null}
              onChange={(option) => run('setChangeClass', { changeId: change.id, class: option.value })}
            />
            <Tooltip content={change.ruleDescription || 'No rule description recorded.'}>
              <Text size="small" color="color.text.subtle">
                {change.classSource === 'user' ? 'Set by you' : `Rule: ${change.rule || 'default'}`}
              </Text>
            </Tooltip>
          </Stack>
        ),
      },
    ],
  }));

  return (
    <Stack space="space.100">
      <Inline>
        <Muted>Each class decides which tasks a change creates. Change a class to rebuild the plan; manual task edits are kept.</Muted>
      </Inline>
      <DynamicTable head={head} rows={rows} emptyView="No changes found between these protocol versions." label="Protocol changes" />
    </Stack>
  );
}
