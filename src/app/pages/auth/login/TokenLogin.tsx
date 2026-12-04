/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import {
  Box,
  Icon,
  Icons,
  Overlay,
  OverlayBackdrop,
  OverlayCenter,
  Spinner,
  Text,
  color,
  config,
} from 'folds';
import React, { useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAutoDiscoveryInfo } from '../../../hooks/useAutoDiscoveryInfo';
import { AsyncStatus, useAsyncCallback } from '../../../hooks/useAsyncCallback';
import { LoginError, login, useLoginComplete } from './loginUtil';
import { getInitialDeviceDisplayName } from '../../../utils/user-agent';

function LoginTokenError({ message }: { message: string }) {
  const { t } = useTranslation();
  return (
    <Box
      style={{
        backgroundColor: color.Critical.Container,
        color: color.Critical.OnContainer,
        padding: config.space.S300,
        borderRadius: config.radii.R400,
      }}
      justifyContent="Start"
      alignItems="Start"
      gap="300"
    >
      <Icon size="300" filled src={Icons.Warning} />
      <Box direction="Column" gap="100">
        <Text size="L400">{t('pages:auth.login.token_login')}</Text>
        <Text size="T300">
          <b>{message}</b>
        </Text>
      </Box>
    </Box>
  );
}

type TokenLoginProps = {
  token: string;
};
export function TokenLogin({ token }: TokenLoginProps) {
  const { t } = useTranslation();
  const discovery = useAutoDiscoveryInfo();
  const baseUrl = discovery['m.homeserver'].base_url;

  const [loginState, startLogin] = useAsyncCallback(useCallback(login, []));

  const handleLoginComplete = useLoginComplete();

  useEffect(() => {
    startLogin(baseUrl, {
      type: 'm.login.token',
      token,
      initial_device_display_name: getInitialDeviceDisplayName(),
    }).then(([, data]) => {
      if (data) handleLoginComplete(data);
    });
  }, [baseUrl, token, startLogin, handleLoginComplete]);

  const [loginError] = loginState.status === AsyncStatus.Success ? loginState.data : [];

  return (
    <>
      {loginError && (
        <>
          {loginError === LoginError.Forbidden && (
            <LoginTokenError message={t('pages:auth.login.invalid_login_token')} />
          )}
          {loginError === LoginError.UserDeactivated && (
            <LoginTokenError message={t('pages:auth.login.this_account_has_been_deactivated')} />
          )}
          {loginError === LoginError.InvalidRequest && (
            <LoginTokenError message={t('pages:auth.login.failed_to_login_part_of_your')} />
          )}
          {loginError === LoginError.RateLimited && (
            <LoginTokenError message={t('pages:auth.login.failed_to_login_your_login_request')} />
          )}
          {loginError === LoginError.Unknown && (
            <LoginTokenError message={t('pages:auth.login.failed_to_login_unknown')} />
          )}
        </>
      )}
      {loginState.status === AsyncStatus.Error && (
        <LoginTokenError
          message={
            loginState.error instanceof Error
              ? loginState.error.message
              : 'Your request to login has been failed for unknown reasons.'
          }
        />
      )}
      <Overlay
        open={loginState.status !== AsyncStatus.Error && !loginError}
        backdrop={<OverlayBackdrop />}
      >
        <OverlayCenter>
          <Spinner size="600" variant="Secondary" />
        </OverlayCenter>
      </Overlay>
    </>
  );
}
