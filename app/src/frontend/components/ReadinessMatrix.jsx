import React from 'react';
import { DynamicTable, Inline, Text } from '@forge/react';
import { GateState, SiteStatus } from './GateLozenge';
import { formatVersion } from './format';

const GATES = ['ethics', 'consent', 'training', 'systems'];
const head = {
  cells: [
    { key: 'site', content: 'Site' },
    { key: 'version', content: 'Running' },
    ...GATES.map((gate) => ({ key: gate, content: gate[0].toUpperCase() + gate.slice(1) })),
    { key: 'status', content: 'Status' },
    { key: 'days', content: 'Days waiting' },
  ],
};

const openCount = (items, siteId, gate) => items.filter((item) => item.siteId === siteId && item.gate === gate && !item.done).length;

export function ReadinessMatrix({ readiness, items, sites }) {
  const countries = new Map((sites ?? []).map((site) => [site.id, site.country]));
  const rows = (readiness ?? []).map((site) => ({
    key: site.siteId,
    cells: [
      {
        key: 'site',
        content: (
          <Inline space="space.100" alignBlock="center">
            <Text weight="bold">{`${site.siteId} ${site.siteName ?? ''}`.trim()}</Text>
            {countries.get(site.siteId) && <Text size="small" color="color.text.subtle">{countries.get(site.siteId)}</Text>}
          </Inline>
        ),
      },
      { key: 'version', content: <Text>{formatVersion(site.runningVersion)}</Text> },
      ...GATES.map((gate) => ({
        key: gate,
        content: <GateState state={site.gates?.[gate]} openCount={openCount(items, site.siteId, gate)} />,
      })),
      { key: 'status', content: <SiteStatus cleared={site.cleared} /> },
      { key: 'days', content: site.cleared ? null : <Text>{String(site.mixedVersionDays ?? 0)}</Text> },
    ],
  }));
  return <DynamicTable head={head} rows={rows} label="Site readiness by gate" />;
}
