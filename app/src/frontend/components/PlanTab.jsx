import React, { useState } from 'react';
import { Button, DatePicker, DynamicTable, Heading, Inline, Lozenge, Stack, Text, Textfield, Toggle } from '@forge/react';
import { Dialog } from './Dialog';
import { Muted } from './Notices';
import { humanize } from './format';

const head = {
  cells: [
    { key: 'include', content: 'Include', width: 8 },
    { key: 'task', content: 'Task', width: 44 },
    { key: 'gate', content: 'Gate', width: 12 },
    { key: 'due', content: 'Due', width: 20 },
    { key: 'role', content: 'Role', width: 16 },
  ],
};

function groupBySite(items, sites) {
  const names = new Map((sites ?? []).map((site) => [site.id, site]));
  const groups = new Map();
  items.forEach((item) => {
    if (!groups.has(item.siteId)) groups.set(item.siteId, { id: item.siteId, site: names.get(item.siteId), items: [] });
    groups.get(item.siteId).items.push(item);
  });
  return [...groups.values()];
}

export function PlanTab({ items, sites, run, busy }) {
  const [editing, setEditing] = useState(null);
  const update = (id, patch) => run('updatePlanItem', { id, ...patch });

  const save = async () => {
    const result = await update(editing.id, { summary: editing.summary.trim() });
    if (result) setEditing(null);
  };

  const rowsFor = (group) =>
    group.items.map((item) => {
      const Label = item.excluded ? Muted : Text;
      return {
        key: item.id,
        cells: [
          { key: 'include', content: <Toggle isChecked={!item.excluded} onChange={(event) => update(item.id, { excluded: !event.target.checked })} label={`Include ${item.summary}`} /> },
          {
            key: 'task',
            content: (
              <Inline space="space.100" alignBlock="center">
                <Label>{item.summary}</Label>
                <Button appearance="subtle" spacing="compact" onClick={() => setEditing({ id: item.id, summary: item.summary })}>Edit</Button>
              </Inline>
            ),
          },
          { key: 'gate', content: <Lozenge appearance="default">{humanize(item.gate)}</Lozenge> },
          {
            key: 'due',
            content: <DatePicker value={item.dueDate || ''} onChange={(value) => value && value !== item.dueDate && update(item.id, { dueDate: value })} />,
          },
          { key: 'role', content: <Label>{item.role || '-'}</Label> },
        ],
      };
    });

  const groups = groupBySite(items, sites);
  return (
    <Stack space="space.300">
      <Muted>Switch off any task you do not want created. Excluded tasks are dropped when you approve.</Muted>
      {groups.length === 0 && <Muted>No tasks proposed. Check the playbook and the change classes.</Muted>}
      {groups.map((group) => (
        <Stack key={group.id} space="space.100">
          <Heading size="small">{group.site ? `${group.id} ${group.site.name}` : group.id}</Heading>
          <DynamicTable head={head} rows={rowsFor(group)} label={`Tasks for ${group.id}`} />
        </Stack>
      ))}
      <Dialog
        open={Boolean(editing)}
        title="Edit task summary"
        onClose={() => setEditing(null)}
        onConfirm={save}
        confirmLabel="Save summary"
        loading={busy === 'updatePlanItem'}
        disabled={!editing || editing.summary.trim().length < 1 || editing.summary.length > 250}
      >
        {editing && (
          <Stack space="space.050">
            <Text weight="bold">Summary</Text>
            <Textfield value={editing.summary} onChange={(event) => setEditing({ ...editing, summary: event.target.value })} />
            <Muted>Up to 250 characters.</Muted>
          </Stack>
        )}
      </Dialog>
    </Stack>
  );
}
