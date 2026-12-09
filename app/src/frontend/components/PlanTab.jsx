import React, { useState } from 'react';
import { Button, Checkbox, DatePicker, DynamicTable, Heading, Label, Stack, Text, Textfield } from '@forge/react';
import { Dialog } from './Dialog';
import { flagResult } from './flags';
import { Muted } from './Notices';
import { formatDate, humanize } from './format';

const head = {
  cells: [
    { key: 'task', content: 'Task', width: 52 },
    { key: 'gate', content: 'Gate', width: 12 },
    { key: 'due', content: 'Due', width: 14 },
    { key: 'role', content: 'Role', width: 16 },
    { key: 'edit', content: 'Actions', width: 6 },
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
    const original = items.find((item) => item.id === editing.id);
    const patch = { summary: editing.summary.trim() };
    if (editing.dueDate && editing.dueDate !== original?.dueDate) patch.dueDate = editing.dueDate;
    const result = await update(editing.id, patch);
    if (result) setEditing(null);
  };

  const rowsFor = (group) =>
    group.items.map((item) => {
      const Plain = item.excluded ? Muted : Text;
      return {
        key: item.id,
        cells: [
          {
            key: 'task',
            content: <Checkbox isChecked={!item.excluded} label={item.summary} onChange={async (event) => {
                  const keep = event.target.checked;
                  flagResult(await update(item.id, { excluded: !keep }), keep ? 'Task added back' : 'Task left out');
                }} />,
          },
          { key: 'gate', content: <Plain>{humanize(item.gate)}</Plain> },
          { key: 'due', content: <Plain>{formatDate(item.dueDate)}</Plain> },
          { key: 'role', content: <Plain>{item.role || 'Anyone'}</Plain> },
          {
            key: 'edit',
            content: (
              <Button appearance="subtle" spacing="compact" onClick={() => setEditing({ id: item.id, summary: item.summary, dueDate: item.dueDate || '' })}>
                Edit
              </Button>
            ),
          },
        ],
      };
    });

  const groups = groupBySite(items, sites);
  return (
    <Stack space="space.300">
      <Muted>Untick any task you do not want. Unticked tasks are left out when you approve.</Muted>
      {groups.length === 0 && <Muted>No tasks yet. Check the playbook and the change types.</Muted>}
      {groups.map((group) => (
        <Stack key={group.id} space="space.100">
          <Heading size="small">{group.site ? `${group.id} ${group.site.name}` : group.id}</Heading>
          <DynamicTable head={head} rows={rowsFor(group)} label={`Tasks for ${group.id}`} />
        </Stack>
      ))}
      <Dialog
        open={Boolean(editing)}
        title="Edit task"
        onClose={() => setEditing(null)}
        onConfirm={save}
        confirmLabel="Save"
        loading={busy === 'updatePlanItem'}
        disabled={!editing || editing.summary.trim().length < 1 || editing.summary.length > 250}
      >
        {editing && (
          <Stack space="space.200">
            <Stack space="space.050">
              <Label labelFor="task-summary">Task</Label>
              <Textfield id="task-summary" value={editing.summary} onChange={(event) => setEditing({ ...editing, summary: event.target.value })} />
              <Muted>Up to 250 characters.</Muted>
            </Stack>
            <Stack space="space.050">
              <Label labelFor="task-due">Due date</Label>
              <DatePicker selectProps={{ inputId: 'task-due' }} dateFormat="D MMM YYYY" locale="en-GB" value={editing.dueDate} onChange={(value) => setEditing({ ...editing, dueDate: value || editing.dueDate })} />
            </Stack>
          </Stack>
        )}
      </Dialog>
    </Stack>
  );
}
