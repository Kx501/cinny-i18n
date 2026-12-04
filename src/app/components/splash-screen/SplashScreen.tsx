/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import { Box, Text } from 'folds';
import React, { ReactNode } from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import * as patternsCSS from '../../styles/Patterns.css';
import * as css from './SplashScreen.css';
import CinnySVG from '../../../../public/res/svg/cinny.svg';

type SplashScreenProps = {
  footer?: ReactNode;
  children?: ReactNode;
};
export function SplashScreen({ footer, children }: SplashScreenProps) {
  const { t } = useTranslation();
  return (
    <Box
      className={classNames(css.SplashScreen, patternsCSS.BackgroundDotPattern)}
      direction="Column"
    >
      {children || (
        <Box grow="Yes" direction="Column" alignItems="Center" justifyContent="Center" gap="400">
          <img
            className={css.SplashLogo}
            src={CinnySVG}
            alt={t('components:splash-screen.cinny_logo')}
          />
          <Text size="H2" align="Center">
            {t('components:splash-screen.cinny')}
          </Text>
        </Box>
      )}
      <Box
        className={css.SplashScreenFooter}
        shrink="No"
        alignItems="Center"
        justifyContent="Center"
      >
        {footer}
      </Box>
    </Box>
  );
}
