import React, { useState } from 'react';
import { Button, DynamicTable, Inline, Select, Stack, Text, Textfield } from '@forge/react';
import { Dialog } from './Dialog';
import { Muted } from './Notices';
import { humanize } from './format';

const head = {
  cells: [
    { key: 'summary', content: 'Task template', width: 40 },
    { key: 'gate', content: 'Gate', width: 12 },
    { key: 'classes', content: 'Applies to', width: 20 },
    { key: 'role', content: 'Role', width: 14 },
    { key: 'due', content: 'Due after approval', width: 14 },
    { key: 'actions', content: '' },
  ],
};

const appliesTo = (template) => {
  const list = [].concat(template.class ?? '*');
  return list.includes('*') ? 'All classes' : list.map(humanize).join(', ');
};

export function PlaybookTab({ templates, gates, run, busy }) {
  const [editing, setEditing] = useState(null);
  const gateOptions = (gates ?? []).map((value) => ({ label: humanize(value), value }));
  const save = async (next) => {
    const result = await run('savePlaybook', { templates: next });
    if (result) setEditing(null);
  };

  const apply = () => {
    const offset = Number(editing.dueOffsetDays);
    save(templates.map((template) => (template.id === editing.id ? { ...template, ...editing, dueOffsetDays: offset } : template)));
  };

  const rows = templates.map((template) => ({
    key: template.id,
    cells: [
      { key: 'summary', content: <Text>{template.summary}</Text> },
      { key: 'gate', content: <Text>{humanize(template.gate)}</Text> },
      { key: 'classes', content: <Text>{appliesTo(template)}</Text> },
      { key: 'role', content: <Text>{template.role}</Text> },
      { key: 'due', content: <Text>{`${template.dueOffsetDays} days`}</Text> },
      {
        key: 'actions',
        content: (
          <Inline space="space.050">
            <Button appearance="subtle" spacing="compact" onClick={() => setEditing({ ...template, dueOffsetDays: String(template.dueOffsetDays) })}>Edit</Button>
            {templates.length > 1 && (
              <Button appearance="subtle" spacing="compact" onClick={() => save(templates.filter((item) => item.id !== template.id))}>Remove</Button>
            )}
          </Inline>
        ),
      },
    ],
  }));

  const offset = Number(editing?.dueOffsetDays);
  const invalid = !editing || !editing.summary.trim() || !editing.role.trim() || !Number.isInteger(offset) || offset < 0 || offset > 365;

  return (
    <Stack space="space.100">
      <Muted>The playbook maps each change class to task templates. Use {'{site}'} and {'{version}'} in a summary. Changes rebuild the draft plan.</Muted>
      <DynamicTable head={head} rows={rows} label="Playbook templates" />
      <Dialog open={Boolean(editing)} title="Edit task template" onClose={() => setEditing(null)} onConfirm={apply} confirmLabel="Save template" loading={busy === 'savePlaybook'} disabled={invalid}>
        {editing && (
          <Stack space="space.150">
            <Stack space="space.050">
              <Text weight="bold">Summary</Text>
              <Textfield value={editing.summary} onChange={(event) => setEditing({ ...editing, summary: event.target.value })} />
            </Stack>
            <Stack space="space.050">
              <Text weight="bold">Gate</Text>
              <Select inputId="template-gate" options={gateOptions} value={gateOptions.find((option) => option.value === editing.gate) ?? null} onChange={(option) => setEditing({ ...editing, gate: option.value })} />
            </Stack>
            <Stack space="space.050">
              <Text weight="bold">Role</Text>
              <Textfield value={editing.role} onChange={(event) => setEditing({ ...editing, role: event.target.value })} />
            </Stack>
            <Stack space="space.050">
              <Text weight="bold">Due after approval (days, 0 to 365)</Text>
              <Textfield value={editing.dueOffsetDays} onChange={(event) => setEditing({ ...editing, dueOffsetDays: event.target.value })} />
            </Stack>
          </Stack>
        )}
      </Dialog>
    </Stack>
  );
}
