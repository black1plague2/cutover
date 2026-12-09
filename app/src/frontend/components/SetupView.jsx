import React, { useEffect, useState } from 'react';
import { Box, Button, ErrorMessage, Heading, Inline, Label, LoadingButton, Select, Stack, Text, Textfield, xcss } from '@forge/react';
import { invoke } from '@forge/bridge';
import { Muted } from './Notices';
import { pageIdFrom } from './format';

const card = xcss({ maxWidth: '640px' });

export function SetupView({ run, busy }) {
  const [spaces, setSpaces] = useState([]);
  const [space, setSpace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [pageId, setPageId] = useState('');
  const [ownPage, setOwnPage] = useState(false);

  useEffect(() => {
    invoke('listSpaces')
      .then((result) => {
        const options = (result?.spaces ?? []).map((item) => ({ label: `${item.name} (${item.key})`, value: item.id }));
        setSpaces(options);
        setSpace((current) => current ?? options[0] ?? null);
      })
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, []);

  const parsedPageId = pageIdFrom(pageId);
  const badLink = pageId.trim() !== '' && !parsedPageId;

  return (
    <Box xcss={card}>
      <Stack space="space.300">
        <Stack space="space.100">
          <Heading size="medium">See which sites can run the new protocol</Heading>
          <Text>Cutover reads your protocol page in Confluence, turns each change into tasks for every site, and shows which sites are ready.</Text>
        </Stack>
        <Stack space="space.050">
          <Label labelFor="sample-space">Space for the sample protocol page</Label>
          <Select inputId="sample-space" options={spaces} value={space} onChange={setSpace} isLoading={loading} placeholder="Choose a space" />
          {failed && <Muted>Cutover could not list your Confluence spaces. Reload the page.</Muted>}
        </Stack>
        <Inline space="space.100">
          <LoadingButton appearance="primary" isLoading={busy === 'loadSampleStudy'} isDisabled={!space} onClick={() => run('loadSampleStudy', { spaceId: space.value })}>
            Load sample study
          </LoadingButton>
          <Button onClick={() => setOwnPage((value) => !value)}>Use my own protocol page</Button>
        </Inline>
        {ownPage && (
          <Stack space="space.050">
            <Label labelFor="page-link">Protocol page link</Label>
            <Inline space="space.100" alignBlock="center">
              <Textfield id="page-link" value={pageId} isInvalid={badLink} onChange={(event) => setPageId(event.target.value)} />
              <LoadingButton isLoading={busy === 'trackPage'} isDisabled={!parsedPageId} onClick={() => run('trackPage', { pageId: parsedPageId })}>
                Track page
              </LoadingButton>
            </Inline>
            {badLink ? <ErrorMessage>That is not a Confluence page link.</ErrorMessage> : <Muted>Paste the link from Confluence, or the page number.</Muted>}
          </Stack>
        )}
        <Muted>The sample study is made up. It has no real patient data.</Muted>
      </Stack>
    </Box>
  );
}
