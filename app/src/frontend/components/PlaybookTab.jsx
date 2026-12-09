import React, { useState } from 'react';
import { Button, DynamicTable, ErrorMessage, Inline, Label, Select, Stack, Text, Textfield } from '@forge/react';
import { Dialog } from './Dialog';
import { Muted } from './Notices';
import { humanize } from './format';

const head = {
  cells: [
    { key: 'summary', content: 'Task', width: 40 },
    { key: 'gate', content: 'Gate', width: 12 },
    { key: 'classes', content: 'For changes of type', width: 20 },
    { key: 'role', content: 'Role', width: 14 },
    { key: 'due', content: 'Due', width: 14 },
    { key: 'actions', content: 'Actions' },
  ],
};

const appliesTo = (template) => {
  const list = [].concat(template.class ?? '*');
  return list.includes('*') ? 'Any type' : list.map(humanize).join(', ');
};

export function PlaybookTab({ templates, gates, run, busy }) {
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const gateOptions = (gates ?? []).map((value) => ({ label: humanize(value), value }));
  const save = async (next) => {
    const result = await run('savePlaybook', { templates: next });
    if (result) {
      setEditing(null);
      setRemoving(null);
    }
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
      { key: 'due', content: <Text>{`${template.dueOffsetDays} days after approval`}</Text> },
      {
        key: 'actions',
        content: (
          <Inline space="space.050">
            <Button appearance="subtle" spacing="compact" onClick={() => setEditing({ ...template, dueOffsetDays: String(template.dueOffsetDays) })}>Edit</Button>
            {templates.length > 1 && (
              <Button appearance="subtle" spacing="compact" onClick={() => setRemoving(template)}>Remove</Button>
            )}
          </Inline>
        ),
      },
    ],
  }));

  const offset = Number(editing?.dueOffsetDays);
  const daysValid = editing?.dueOffsetDays !== '' && Number.isInteger(offset) && offset >= 0 && offset <= 365;
  const invalid = !editing || !editing.summary.trim() || !editing.role.trim() || !daysValid;

  return (
    <Stack space="space.100">
      <Muted>Each change type creates these tasks for every site. Write {'{site}'} and {'{version}'} where the name and version should go.</Muted>
      <DynamicTable head={head} rows={rows} label="Playbook templates" />
      <Dialog open={Boolean(editing)} title="Edit task" onClose={() => setEditing(null)} onConfirm={apply} confirmLabel="Save" loading={busy === 'savePlaybook'} disabled={invalid}>
        {editing && (
          <Stack space="space.150">
            <Stack space="space.050">
              <Label labelFor="template-summary">Task</Label>
              <Textfield id="template-summary" value={editing.summary} onChange={(event) => setEditing({ ...editing, summary: event.target.value })} />
            </Stack>
            <Stack space="space.050">
              <Label labelFor="template-gate">Gate</Label>
              <Select inputId="template-gate" options={gateOptions} value={gateOptions.find((option) => option.value === editing.gate) ?? null} onChange={(option) => setEditing({ ...editing, gate: option.value })} />
            </Stack>
            <Stack space="space.050">
              <Label labelFor="template-role">Role</Label>
              <Textfield id="template-role" value={editing.role} onChange={(event) => setEditing({ ...editing, role: event.target.value })} />
            </Stack>
            <Stack space="space.050">
              <Label labelFor="template-days">Days after approval</Label>
              <Textfield id="template-days" type="number" min={0} max={365} value={editing.dueOffsetDays} isInvalid={editing.dueOffsetDays !== '' && !daysValid} onChange={(event) => setEditing({ ...editing, dueOffsetDays: event.target.value })} />
              {editing.dueOffsetDays !== '' && !daysValid ? <ErrorMessage>Enter a whole number from 0 to 365.</ErrorMessage> : <Muted>0 to 365</Muted>}
            </Stack>
          </Stack>
        )}
      </Dialog>
      <Dialog
        open={Boolean(removing)}
        title="Remove this task?"
        onClose={() => setRemoving(null)}
        onConfirm={() => save(templates.filter((item) => item.id !== removing.id))}
        confirmLabel="Remove"
        confirmAppearance="danger"
        loading={busy === 'savePlaybook'}
      >
        <Text>It leaves the draft plan for every site.</Text>
      </Dialog>
    </Stack>
  );
}
