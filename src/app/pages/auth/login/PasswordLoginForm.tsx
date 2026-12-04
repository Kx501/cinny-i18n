/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import React, { FormEventHandler, MouseEventHandler, useCallback, useState } from 'react';
import {
  Box,
  Button,
  Header,
  Icon,
  IconButton,
  Icons,
  Input,
  Menu,
  Overlay,
  OverlayBackdrop,
  OverlayCenter,
  PopOut,
  RectCords,
  Spinner,
  Text,
  config,
} from 'folds';
import FocusTrap from 'focus-trap-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useSetAtom } from 'jotai';
import { getMxIdLocalPart, getMxIdServer, isUserId } from '../../../utils/matrix';
import { EMAIL_REGEX } from '../../../utils/regex';
import { useAutoDiscoveryInfo } from '../../../hooks/useAutoDiscoveryInfo';
import { AsyncStatus, useAsyncCallback } from '../../../hooks/useAsyncCallback';
import { useAuthServer } from '../../../hooks/useAuthServer';
import { useClientConfig } from '../../../hooks/useClientConfig';
import { LoginError, factoryGetBaseUrl, login, useLoginComplete } from './loginUtil';
import { PasswordInput } from '../../../components/password-input';
import { FieldError } from '../FiledError';
import { getHomePath, getResetPasswordPath } from '../../pathUtils';
import { stopPropagation } from '../../../utils/keyboard';
import { getInitialDeviceDisplayName } from '../../../utils/user-agent';
import { sessionUserIdAtom } from '../../../state/sessions';
import { userHasSession } from '../../../../client/sessions';

function UsernameHint({ server }: { server: string }) {
  const { t } = useTranslation();
  const [anchor, setAnchor] = useState<RectCords>();

  const handleOpenMenu: MouseEventHandler<HTMLElement> = (evt) => {
    setAnchor(evt.currentTarget.getBoundingClientRect());
  };
  return (
    <PopOut
      anchor={anchor}
      position="Top"
      align="End"
      content={
        <FocusTrap
          focusTrapOptions={{
            initialFocus: false,
            onDeactivate: () => setAnchor(undefined),
            clickOutsideDeactivates: true,
            escapeDeactivates: stopPropagation,
          }}
        >
          <Menu>
            <Header size="300" style={{ padding: `0 ${config.space.S200}` }}>
              <Text size="L400">{t('pages:auth.login.hint')}</Text>
            </Header>
            <Box
              style={{ padding: config.space.S200, paddingTop: 0 }}
              direction="Column"
              tabIndex={0}
              gap="100"
            >
              <Text size="T300">
                <Text as="span" size="Inherit" priority="300">
                  {t('pages:auth.login.username')}
                </Text>{' '}
                user123
              </Text>
              <Text size="T300">
                <Text as="span" size="Inherit" priority="300">
                  {t('pages:auth.login.matrix_id')}
                </Text>
                {` @user123:${server}`}
              </Text>
              <Text size="T300">
                <Text as="span" size="Inherit" priority="300">
                  {t('pages:auth.login.email')}
                </Text>
                {` user123@${server}`}
              </Text>
            </Box>
          </Menu>
        </FocusTrap>
      }
    >
      <IconButton
        tabIndex={-1}
        onClick={handleOpenMenu}
        type="button"
        variant="Background"
        size="300"
        radii="300"
        aria-pressed={!!anchor}
      >
        <Icon style={{ opacity: config.opacity.P300 }} size="100" src={Icons.Info} />
      </IconButton>
    </PopOut>
  );
}

type PasswordLoginFormProps = {
  defaultUsername?: string;
  defaultEmail?: string;
};
export function PasswordLoginForm({ defaultUsername, defaultEmail }: PasswordLoginFormProps) {
  const { t } = useTranslation();
  const server = useAuthServer();
  const clientConfig = useClientConfig();

  const navigate = useNavigate();
  const setSessionUserId = useSetAtom(sessionUserIdAtom);

  const serverDiscovery = useAutoDiscoveryInfo();
  const baseUrl = serverDiscovery['m.homeserver'].base_url;

  const [loginState, startLogin] = useAsyncCallback(useCallback(login, []));
  const [loginError, customLoginResponse] =
    loginState.status === AsyncStatus.Success ? loginState.data : [];

  const handleLoginComplete = useLoginComplete();

  const openExisting = (userId: string) => {
    setSessionUserId(userId);
    navigate(getHomePath(), { replace: true });
  };

  const handleUsernameLogin = (username: string, password: string) => {
    const userId = `@${username}:${server}`;
    if (userHasSession(userId)) {
      openExisting(userId);
      return;
    }

    startLogin(baseUrl, {
      type: 'm.login.password',
      identifier: {
        type: 'm.id.user',
        user: username,
      },
      password,
      initial_device_display_name: getInitialDeviceDisplayName(),
    }).then(([, data]) => {
      if (data) handleLoginComplete(data);
    });
  };

  const handleMxIdLogin = async (mxId: string, password: string) => {
    if (userHasSession(mxId)) {
      openExisting(mxId);
      return;
    }

    const mxIdServer = getMxIdServer(mxId);
    const mxIdUsername = getMxIdLocalPart(mxId);
    if (!mxIdServer || !mxIdUsername) return;

    const getBaseUrl = factoryGetBaseUrl(clientConfig, mxIdServer);

    startLogin(getBaseUrl, {
      type: 'm.login.password',
      identifier: {
        type: 'm.id.user',
        user: mxIdUsername,
      },
      password,
      initial_device_display_name: getInitialDeviceDisplayName(),
    }).then(([, data]) => {
      if (data) handleLoginComplete(data);
    });
  };
  const handleEmailLogin = (email: string, password: string) => {
    startLogin(baseUrl, {
      type: 'm.login.password',
      identifier: {
        type: 'm.id.thirdparty',
        medium: 'email',
        address: email,
      },
      password,
      initial_device_display_name: getInitialDeviceDisplayName(),
    }).then(([, data]) => {
      if (data) handleLoginComplete(data);
    });
  };

  const handleSubmit: FormEventHandler<HTMLFormElement> = (evt) => {
    evt.preventDefault();
    const { usernameInput, passwordInput } = evt.target as HTMLFormElement & {
      usernameInput: HTMLInputElement;
      passwordInput: HTMLInputElement;
    };

    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    if (!username) {
      usernameInput.focus();
      return;
    }
    if (!password) {
      passwordInput.focus();
      return;
    }

    if (isUserId(username)) {
      handleMxIdLogin(username, password);
      return;
    }
    if (EMAIL_REGEX.test(username)) {
      handleEmailLogin(username, password);
      return;
    }
    handleUsernameLogin(username, password);
  };

  return (
    <Box as="form" onSubmit={handleSubmit} direction="Inherit" gap="400">
      <Box direction="Column" gap="100">
        <Text as="label" size="L400" priority="300">
          {t('pages:auth.login.username')}
        </Text>
        <Input
          defaultValue={defaultUsername ?? defaultEmail}
          style={{ paddingRight: config.space.S300 }}
          name="usernameInput"
          variant="Background"
          size="500"
          required
          outlined
          after={<UsernameHint server={server} />}
        />
        {loginError && (
          <>
            {loginError === LoginError.ServerNotAllowed && (
              <FieldError message={t('pages:auth.login.login_with_custom_server_not_allowed')} />
            )}
            {loginError === LoginError.InvalidServer && (
              <FieldError message={t('pages:auth.login.failed_to_find_your_matrix_id_server')} />
            )}
          </>
        )}
      </Box>
      <Box direction="Column" gap="100">
        <Text as="label" size="L400" priority="300">
          {t('pages:auth.login.password')}
        </Text>
        <PasswordInput name="passwordInput" variant="Background" size="500" outlined required />
        <Box alignItems="Start" justifyContent="SpaceBetween" gap="200">
          {loginError && (
            <>
              {loginError === LoginError.Forbidden && (
                <FieldError message={t('pages:auth.login.invalid_username_or_password')} />
              )}
              {loginError === LoginError.UserDeactivated && (
                <FieldError message={t('pages:auth.login.this_account_has_been_deactivated')} />
              )}
              {loginError === LoginError.InvalidRequest && (
                <FieldError message={t('pages:auth.login.failed_to_login_part_of_your')} />
              )}
              {loginError === LoginError.RateLimited && (
                <FieldError message={t('pages:auth.login.failed_to_login_your_login_request')} />
              )}
              {loginError === LoginError.Unknown && (
                <FieldError message={t('pages:auth.login.failed_to_login_unknown')} />
              )}
            </>
          )}
          {loginState.status === AsyncStatus.Error && (
            <FieldError
              message={
                loginState.error instanceof Error
                  ? loginState.error.message
                  : 'Your request to login has been failed for unknown reasons.'
              }
            />
          )}
          <Box grow="Yes" shrink="No" justifyContent="End">
            <Text as="span" size="T200" priority="400" align="Right">
              <Link to={getResetPasswordPath(server)}>{t('pages:auth.login.forget_password')}</Link>
            </Text>
          </Box>
        </Box>
      </Box>
      <Button type="submit" variant="Primary" size="500">
        <Text as="span" size="B500">
          {t('pages:auth.login.login')}
        </Text>
      </Button>

      <Overlay
        open={loginState.status === AsyncStatus.Loading || !!customLoginResponse}
        backdrop={<OverlayBackdrop />}
      >
        <OverlayCenter>
          <Spinner variant="Secondary" size="600" />
        </OverlayCenter>
      </Overlay>
    </Box>
  );
}
