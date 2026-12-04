/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import React, { useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Chip, Icon, Icons, Spinner, Text, color } from 'folds';
import {
  Outlet,
  generatePath,
  matchPath,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';

import {
  clientAllowedServer,
  clientDefaultServer,
  useClientConfig,
} from '../../hooks/useClientConfig';
import { AsyncStatus, useAsyncCallback } from '../../hooks/useAsyncCallback';
import { LOGIN_PATH, REGISTER_PATH, RESET_PASSWORD_PATH } from '../paths';
import { ServerPicker } from './ServerPicker';
import { AutoDiscoveryAction, autoDiscovery } from '../../cs-api';
import { SpecVersionsLoader } from '../../components/SpecVersionsLoader';
import { SpecVersionsProvider } from '../../hooks/useSpecVersions';
import { AutoDiscoveryInfoProvider } from '../../hooks/useAutoDiscoveryInfo';
import { AuthFlowsLoader } from '../../components/AuthFlowsLoader';
import { AuthFlowsProvider } from '../../hooks/useAuthFlows';
import { AuthServerProvider } from '../../hooks/useAuthServer';
import { tryDecodeURIComponent } from '../../utils/dom';
import { AuthLayout, AuthLogo } from '../../components/auth-layout';
import { useUnauthThemeManager } from '../ThemeManager';
import { useSessions } from '../../hooks/useSessions';
import { getRootPath } from '../pathUtils';

const currentAuthPath = (pathname: string): string => {
  if (matchPath(LOGIN_PATH, pathname)) {
    return LOGIN_PATH;
  }
  if (matchPath(RESET_PASSWORD_PATH, pathname)) {
    return RESET_PASSWORD_PATH;
  }
  if (matchPath(REGISTER_PATH, pathname)) {
    return REGISTER_PATH;
  }
  return LOGIN_PATH;
};

function AuthLayoutLoading({ message }: { message: string }) {
  return (
    <Box justifyContent="Center" alignItems="Center" gap="200">
      <Spinner size="100" variant="Secondary" />
      <Text align="Center" size="T300">
        {message}
      </Text>
    </Box>
  );
}

function AuthLayoutError({ message }: { message: string }) {
  return (
    <Box justifyContent="Center" alignItems="Center" gap="200">
      <Text align="Center" style={{ color: color.Critical.Main }} size="T300">
        {message}
      </Text>
    </Box>
  );
}

export function AuthRoot() {
  const { t } = useTranslation();
  useUnauthThemeManager();
  const navigate = useNavigate();
  const location = useLocation();
  const { server: urlEncodedServer } = useParams();
  const sessions = useSessions();

  const clientConfig = useClientConfig();

  const defaultServer = clientDefaultServer(clientConfig);
  let server: string = urlEncodedServer ? tryDecodeURIComponent(urlEncodedServer) : defaultServer;

  if (!clientAllowedServer(clientConfig, server)) {
    server = defaultServer;
  }

  const [discoveryState, discoverServer] = useAsyncCallback(
    useCallback(async (serverName: string) => {
      const response = await autoDiscovery(fetch, serverName);
      return {
        serverName,
        response,
      };
    }, [])
  );

  useEffect(() => {
    if (server) discoverServer(server);
  }, [discoverServer, server]);

  // if server is mismatches with path server, update path
  useEffect(() => {
    if (!urlEncodedServer || tryDecodeURIComponent(urlEncodedServer) !== server) {
      navigate(
        generatePath(currentAuthPath(location.pathname), {
          server: encodeURIComponent(server),
        }),
        { replace: true }
      );
    }
  }, [urlEncodedServer, navigate, location, server]);

  const selectServer = useCallback(
    (newServer: string) => {
      if (newServer === server) {
        if (discoveryState.status === AsyncStatus.Loading) return;
        discoverServer(server);
        return;
      }
      navigate(
        generatePath(currentAuthPath(location.pathname), { server: encodeURIComponent(newServer) })
      );
    },
    [navigate, location, discoveryState, server, discoverServer]
  );

  const [autoDiscoveryError, autoDiscoveryInfo] =
    discoveryState.status === AsyncStatus.Success ? discoveryState.data.response : [];

  return (
    <AuthLayout
      header={
        <Box grow="Yes" direction="Row" gap="300" alignItems="Center">
          <AuthLogo />
          <Box grow="Yes">
            <Text size="H3">{t('pages:auth.cinny')}</Text>
          </Box>
          {sessions.length > 0 && (
            <Chip
              variant="Surface"
              fill="None"
              radii="Pill"
              before={<Icon src={Icons.ArrowUpDown} size="50" />}
              onClick={() => navigate(getRootPath())}
            >
              <Text size="L400">{t('pages:auth.accounts')}</Text>
            </Chip>
          )}
        </Box>
      }
    >
      <Box direction="Column" gap="100">
        <Text as="label" size="L400" priority="300">
          {t('pages:auth.homeserver')}
        </Text>
        <ServerPicker
          server={server}
          serverList={clientConfig.homeserverList ?? []}
          allowCustomServer={clientConfig.allowCustomHomeservers}
          onServerChange={selectServer}
        />
      </Box>
      {discoveryState.status === AsyncStatus.Loading && (
        <AuthLayoutLoading message={t('pages:auth.looking_for_homeserver')} />
      )}
      {discoveryState.status === AsyncStatus.Error && (
        <AuthLayoutError message={t('pages:auth.failed_to_find_homeserver')} />
      )}
      {autoDiscoveryError?.action === AutoDiscoveryAction.FAIL_PROMPT && (
        <AuthLayoutError
          message={t('pages:auth.failed_to_connect_homeserver_configuration', { host: autoDiscoveryError.host })}
        />
      )}
      {autoDiscoveryError?.action === AutoDiscoveryAction.FAIL_ERROR && (
        <AuthLayoutError message={t('pages:auth.failed_to_connect_homeserver_configuration_base')} />
      )}
      {discoveryState.status === AsyncStatus.Success && autoDiscoveryInfo && (
        <AuthServerProvider value={discoveryState.data.serverName}>
          <AutoDiscoveryInfoProvider value={autoDiscoveryInfo}>
            <SpecVersionsLoader
              baseUrl={autoDiscoveryInfo['m.homeserver'].base_url}
              fallback={() => (
                <AuthLayoutLoading
                  message={t('pages:auth.connecting_to_base_url', { base_url: autoDiscoveryInfo['m.homeserver'].base_url })}
                />
              )}
              error={() => (
                <AuthLayoutError message={t('pages:auth.failed_to_connect_either_homeserver_is')} />
              )}
            >
              {(specVersions) => (
                <SpecVersionsProvider value={specVersions}>
                  <AuthFlowsLoader
                    fallback={() => <AuthLayoutLoading message={t('pages:auth.loading_authentication_flow')} />}
                    error={() => (
                      <AuthLayoutError message={t('pages:auth.failed_to_get_authentication_flow_information')} />
                    )}
                  >
                    {(authFlows) => (
                      <AuthFlowsProvider value={authFlows}>
                        <Outlet />
                      </AuthFlowsProvider>
                    )}
                  </AuthFlowsLoader>
                </SpecVersionsProvider>
              )}
            </SpecVersionsLoader>
          </AutoDiscoveryInfoProvider>
        </AuthServerProvider>
      )}
    </AuthLayout>
  );
}
