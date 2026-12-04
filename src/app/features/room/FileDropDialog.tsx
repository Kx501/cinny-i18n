/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import {
  Box,
  Dialog,
  Icon,
  Icons,
  Overlay,
  OverlayBackdrop,
  OverlayCenter,
  Text,
  toRem,
} from 'folds';
import React from 'react';
import { useTranslation } from 'react-i18next';

export function FileDropDialog({ visible }: { visible: boolean }) {
  const { t } = useTranslation();
  return (
    <Overlay open={visible} backdrop={<OverlayBackdrop />} style={{ pointerEvents: 'none' }}>
      <OverlayCenter>
        <Dialog variant="Primary">
          <Box
            direction="Column"
            justifyContent="Center"
            alignItems="Center"
            gap="500"
            style={{ padding: toRem(60) }}
          >
            <Icon size="600" src={Icons.File} />
            <Text size="H4" align="Center">
              {t('features:room.drop_files')}
            </Text>
            <Text align="Center">{t('features:room.drag_and_drop_files')}</Text>
          </Box>
        </Dialog>
      </OverlayCenter>
    </Overlay>
  );
}
