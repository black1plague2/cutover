import React, { useEffect, useState } from 'react';
import { Box, Button, EmptyState, Inline, LoadingButton, Select, Stack, Text, Textfield, xcss } from '@forge/react';
import { invoke } from '@forge/bridge';
import { Muted } from './Notices';
import { pageIdFrom } from './format';

const card = xcss({ maxWidth: '640px', marginInline: 'auto', paddingBlock: 'space.300' });

export function SetupView({ run, busy }) {
  const [spaces, setSpaces] = useState([]);
  const [space, setSpace] = useState(null);
  const [pageId, setPageId] = useState('');
  const [ownPage, setOwnPage] = useState(false);

  useEffect(() => {
    invoke('listSpaces')
      .then((result) => {
        const options = (result?.spaces ?? []).map((item) => ({ label: `${item.name} (${item.key})`, value: item.id }));
        setSpaces(options);
        setSpace((current) => current ?? options[0] ?? null);
      })
      .catch(() => setSpaces([]));
  }, []);

  const parsedPageId = pageIdFrom(pageId);

  return (
    <Box xcss={card}>
      <Stack space="space.200">
        <EmptyState
          header="Know which sites can run the new protocol version"
          description="Cutover compares two versions of a protocol page in Confluence and turns each change into tasks for every site. The board then shows which sites are cleared to run the new version."
          width="wide"
        />
        <Stack space="space.050">
          <Text weight="bold">Confluence space for the sample protocol page</Text>
          <Select
            inputId="sample-space"
            options={spaces}
            value={space}
            onChange={setSpace}
            placeholder={spaces.length ? 'Choose a space' : 'No spaces available'}
          />
        </Stack>
        <Inline space="space.100">
          <LoadingButton appearance="primary" isLoading={busy === 'loadSampleStudy'} isDisabled={!space} onClick={() => run('loadSampleStudy', { spaceId: space.value })}>
            Load sample study
          </LoadingButton>
          <Button onClick={() => setOwnPage((value) => !value)}>Track my own protocol page</Button>
        </Inline>
        {ownPage && (
          <Stack space="space.100">
            <Text weight="bold">Protocol page</Text>
            <Muted>Paste the page link from Confluence, or its numeric ID.</Muted>
            <Inline space="space.100" alignBlock="center">
              <Textfield value={pageId} onChange={(event) => setPageId(event.target.value)} placeholder="https://your-site.atlassian.net/wiki/spaces/.../pages/12345678/..." />
              <LoadingButton
                isLoading={busy === 'trackPage'}
                isDisabled={!parsedPageId}
                onClick={() => run('trackPage', { pageId: parsedPageId })}
              >
                Track page
              </LoadingButton>
            </Inline>
          </Stack>
        )}
        <Muted>Sample data is fictional.</Muted>
      </Stack>
    </Box>
  );
}
