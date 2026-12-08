import React from 'react';
import { DynamicTable, Stack, Text } from '@forge/react';
import { GateState, SiteStatus } from './GateLozenge';
import { formatVersion } from './format';

const GATES = ['ethics', 'consent', 'training', 'systems'];
const head = {
  cells: [
    { key: 'site', content: 'Site' },
    { key: 'version', content: 'Running version' },
    ...GATES.map((gate) => ({ key: gate, content: gate[0].toUpperCase() + gate.slice(1) })),
    { key: 'status', content: 'Status' },
    { key: 'days', content: 'Days mixed' },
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
          <Stack space="space.0">
            <Text weight="bold">{`${site.siteId} ${site.siteName ?? ''}`.trim()}</Text>
            {countries.get(site.siteId) && <Text size="small" color="color.text.subtle">{countries.get(site.siteId)}</Text>}
          </Stack>
        ),
      },
      { key: 'version', content: <Text>{formatVersion(site.runningVersion)}</Text> },
      ...GATES.map((gate) => ({
        key: gate,
        content: <GateState state={site.gates?.[gate]} openCount={openCount(items, site.siteId, gate)} />,
      })),
      { key: 'status', content: <SiteStatus cleared={site.cleared} runningVersion={site.runningVersion} targetVersion={site.targetVersion} /> },
      { key: 'days', content: <Text>{site.cleared ? '-' : String(site.mixedVersionDays ?? 0)}</Text> },
    ],
  }));
  return <DynamicTable head={head} rows={rows} label="Site readiness by gate" />;
}
