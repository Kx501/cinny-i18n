/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import { Box, Button, color, config, Dialog, Header, Icon, IconButton, Icons, Text } from 'folds';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ObjectReader } from 'neurone/lib/utils';
import { StageComponentProps } from './types';

export function OAuthStage({ stageData, submitAuthDict, onCancel }: StageComponentProps) {
  const { t } = useTranslation();
  const { errorCode, error, session, info } = stageData;
  const url = ObjectReader.string(info, 'url');

  const handleSubmit = useCallback(() => {
    submitAuthDict({
      session,
    });
  }, [submitAuthDict, session]);

  return (
    <Dialog>
      <Header
        style={{
          padding: `0 ${config.space.S200} 0 ${config.space.S400}`,
        }}
        variant="Surface"
        size="500"
      >
        <Box grow="Yes">
          <Text size="H4">{t('components:uia-stages.reset_encryption_identity')}</Text>
        </Box>
        <IconButton size="300" onClick={onCancel} radii="300">
          <Icon src={Icons.Cross} />
        </IconButton>
      </Header>

      <Box
        style={{ padding: `0 ${config.space.S400} ${config.space.S400}` }}
        direction="Column"
        gap="400"
      >
        <Text size="T200">
          {t('components:uia-stages.reset_encryption_identity_description')}
        </Text>

        <Box direction="Column" gap="100">
          <Text size="T200">
            <b>1.</b> {t('components:uia-stages.open_account_dashboard_and_approve')}
          </Text>
          <Text size="T200">
            <b>2.</b> {t('components:uia-stages.return_and_continue')}
          </Text>
        </Box>

        {errorCode && (
          <Box alignItems="Center" gap="100" style={{ color: color.Critical.Main }}>
            <Icon size="50" src={Icons.Warning} filled />
            <Text size="T200">
              <b>{`${errorCode}: ${error}`}</b>
            </Text>
          </Box>
        )}
        <Box direction="Column" gap="300">
          <Button
            variant="Secondary"
            onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}
          >
            <Text as="span" size="B400">
              {t('components:uia-stages.open_account_dashboard')}
            </Text>
          </Button>
          <Button variant="Primary" onClick={handleSubmit}>
            <Text as="span" size="B400">
              {t('components:uia-stages.continue')}
            </Text>
          </Button>
        </Box>
      </Box>
    </Dialog>
  );
}
