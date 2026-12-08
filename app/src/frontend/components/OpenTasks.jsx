import React from 'react';
import { DynamicTable, Link, Lozenge, Text } from '@forge/react';
import { formatDate, humanize, isOverdue } from './format';

const head = {
  cells: [
    { key: 'key', content: 'Issue', width: 12 },
    { key: 'summary', content: 'Task', width: 42 },
    { key: 'gate', content: 'Gate', width: 12 },
    { key: 'site', content: 'Site', width: 10 },
    { key: 'due', content: 'Due', width: 16 },
  ],
};

export function OpenTasks({ items }) {
  const open = items
    .filter((item) => !item.done)
    .sort((a, b) => String(a.dueDate ?? '9999').localeCompare(String(b.dueDate ?? '9999')));

  const rows = open.map((item) => ({
    key: item.id,
    cells: [
      { key: 'key', content: item.issueKey ? <Link href={`/browse/${item.issueKey}`}>{item.issueKey}</Link> : <Text color="color.text.subtle">Creating</Text> },
      { key: 'summary', content: <Text>{item.summary}</Text> },
      { key: 'gate', content: <Lozenge appearance="default">{humanize(item.gate)}</Lozenge> },
      { key: 'site', content: <Text>{item.siteId}</Text> },
      {
        key: 'due',
        content: isOverdue(item.dueDate, item.done)
          ? <Text color="color.text.danger" weight="bold">{`${formatDate(item.dueDate)} (overdue)`}</Text>
          : <Text>{formatDate(item.dueDate)}</Text>,
      },
    ],
  }));
  return <DynamicTable head={head} rows={rows} rowsPerPage={10} emptyView="No open tasks. Every site gate is done." label="Open tasks" />;
}
