/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Text, Switch, Button, color, Spinner } from 'folds';
import { postPushersSet } from 'neurone/lib/api/matrix/client/v3/pushers';
import { PusherData } from 'neurone/lib/api/types';
import { SequenceCard } from '../../../components/sequence-card';
import { SequenceCardStyle } from '../styles.css';
import { SettingTile } from '../../../components/setting-tile';
import { useSetting } from '../../../state/hooks/settings';
import { getNotificationState, usePermissionState } from '../../../hooks/usePermission';
import { useEmailNotifications } from '../../../hooks/useEmailNotifications';
import { AsyncStatus, useAsyncCallback } from '../../../hooks/useAsyncCallback';
import { useClient } from '../../../hooks/useClient';

function EmailNotification() {
  const { t } = useTranslation();
  const ct = useClient();
  const [result, refreshResult] = useEmailNotifications();

  const [setState, setEnable] = useAsyncCallback(
    useCallback(
      async (email: string, enable: boolean) => {
        if (enable) {
          await ct.requestAuthJSON(
            postPushersSet({
              body: {
                kind: 'email',
                app_id: 'm.email',
                pushkey: email,
                app_display_name: 'Email Notifications',
                device_display_name: email,
                lang: 'en',
                data: {
                  brand: 'Cinny', // brand field is not in spec.
                } as PusherData,
                append: true,
              },
            })
          );
          return;
        }
        await ct.requestAuthJSON(
          postPushersSet({
            body: {
              pushkey: email,
              app_id: 'm.email',
              kind: null,
            },
          })
        );
      },
      [ct]
    )
  );

  const handleChange = (value: boolean) => {
    if (result && result.email) {
      setEnable(result.email, value).then(() => {
        refreshResult();
      });
    }
  };

  return (
    <SettingTile
      title={t('features:settings.notifications.email_notification')}
      description={
        <>
          {result && !result.email && (
            <Text as="span" style={{ color: color.Critical.Main }} size="T200">
              {t('features:settings.notifications.your_account_does_not_have_any_email')}
            </Text>
          )}
          {result && result.email && <>{t('features:settings.notifications.send_notification_to_your_email')} {`("${result.email}")`}</>}
          {result === null && (
            <Text as="span" style={{ color: color.Critical.Main }} size="T200">
              {t('features:settings.notifications.unexpected_error')}
            </Text>
          )}
          {result === undefined && t('features:settings.notifications.send_notification_to_your_email')}
        </>
      }
      after={
        <>
          {setState.status !== AsyncStatus.Loading &&
            typeof result === 'object' &&
            result?.email && <Switch value={result.enabled} onChange={handleChange} />}
          {(setState.status === AsyncStatus.Loading || result === undefined) && (
            <Spinner variant="Secondary" />
          )}
        </>
      }
    />
  );
}

export function SystemNotification() {
  const { t } = useTranslation();
  const notifPermission = usePermissionState('notifications', getNotificationState());
  const [showNotifications, setShowNotifications] = useSetting('showNotifications');
  const [isNotificationSounds, setIsNotificationSounds] = useSetting('isNotificationSounds');

  const requestNotificationPermission = () => {
    window.Notification.requestPermission();
  };

  return (
    <Box direction="Column" gap="100">
      <Text size="L400">{t('features:settings.notifications.system')}</Text>
      <SequenceCard
        className={SequenceCardStyle}
        variant="SurfaceVariant"
        direction="Column"
        gap="400"
      >
        <SettingTile
          title={t('features:settings.notifications.desktop_notifications')}
          description={
            notifPermission === 'denied' ? (
              <Text as="span" style={{ color: color.Critical.Main }} size="T200">
                {'Notification' in window
                  ? t('features:settings.notifications.notification_permission_is_blocked')
                  : t('features:settings.notifications.notifications_are_not_supported')}
              </Text>
            ) : (
              <span>{t('features:settings.notifications.show_desktop_notifications')}</span>
            )
          }
          after={
            notifPermission === 'prompt' ? (
              <Button size="300" radii="300" onClick={requestNotificationPermission}>
                <Text size="B300">{t('features:settings.notifications.enable')}</Text>
              </Button>
            ) : (
              <Switch
                disabled={notifPermission !== 'granted'}
                value={showNotifications}
                onChange={setShowNotifications}
              />
            )
          }
        />
      </SequenceCard>
      <SequenceCard
        className={SequenceCardStyle}
        variant="SurfaceVariant"
        direction="Column"
        gap="400"
      >
        <SettingTile
          title={t('features:settings.notifications.notification_sound')}
          description={t('features:settings.notifications.play_sound_when_new')}
          after={<Switch value={isNotificationSounds} onChange={setIsNotificationSounds} />}
        />
      </SequenceCard>
      <SequenceCard
        className={SequenceCardStyle}
        variant="SurfaceVariant"
        direction="Column"
        gap="400"
      >
        <EmailNotification />
      </SequenceCard>
    </Box>
  );
}
