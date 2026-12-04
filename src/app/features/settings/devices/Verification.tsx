/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import React, { MouseEventHandler, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Badge,
  Box,
  Button,
  Chip,
  config,
  Icon,
  Icons,
  Spinner,
  Text,
  Overlay,
  OverlayBackdrop,
  OverlayCenter,
  IconButton,
  RectCords,
  PopOut,
  Menu,
  MenuItem,
} from 'folds';
import FocusTrap from 'focus-trap-react';
import { InboundVerification, OutboundVerification } from 'neurone/lib/crypto/machine/verification';
import { AesHmacSha2KeyDescription } from 'neurone/lib/crypto/ssss';
import { VerificationStatus } from '../../../hooks/useDeviceVerificationStatus';
import { InfoCard } from '../../../components/info-card';
import { ManualVerificationTile } from '../../../components/ManualVerification';
import { AsyncState, AsyncStatus, useAsync } from '../../../hooks/useAsyncCallback';
import { DeviceVerification } from '../../../components/DeviceVerification';
import {
  DeviceVerificationReset,
  DeviceVerificationSetup,
} from '../../../components/DeviceVerificationSetup';
import { stopPropagation } from '../../../utils/keyboard';
import { useClient } from '../../../hooks/useClient';

type VerificationStatusBadgeProps = {
  verificationStatus: VerificationStatus;
  otherUnverifiedCount?: number;
};
export function VerificationStatusBadge({
  verificationStatus,
  otherUnverifiedCount,
}: VerificationStatusBadgeProps) {
  const { t } = useTranslation();
  if (
    verificationStatus === VerificationStatus.Unknown ||
    typeof otherUnverifiedCount !== 'number'
  ) {
    return <Spinner size="400" variant="Secondary" />;
  }
  if (verificationStatus === VerificationStatus.Unverified) {
    return (
      <Badge variant="Critical" fill="Solid" size="500">
        <Text size="L400">{t('features:settings.devices.unverified')}</Text>
      </Badge>
    );
  }

  if (otherUnverifiedCount > 0) {
    return (
      <Badge variant="Warning" fill="Solid" size="500">
        <Text size="L400">{otherUnverifiedCount} {t('features:settings.devices.unverified')}</Text>
      </Badge>
    );
  }

  return (
    <Badge variant="Success" fill="Solid" size="500">
      <Text size="L400">{t('features:settings.devices.verified')}</Text>
    </Badge>
  );
}

function LearnStartVerificationFromOtherDevice() {
  const { t } = useTranslation();
  return (
    <Box direction="Column">
      <Text size="T200">{t('features:settings.devices.steps_to_verify')}</Text>
      <Text as="div" size="T200">
        <ul style={{ margin: `${config.space.S100} 0` }}>
          <li>{t('features:settings.devices.open_your_other')}</li>
          <li>
            {t('features:settings.devices.open_settings')}
          </li>
          <li>
            {t('features:settings.devices.find_this_device')}
          </li>
          <li>{t('features:settings.devices.initiate_verification')}</li>
        </ul>
      </Text>
      <Text size="T200">
        {t('features:settings.devices.if_you_do_not')}
      </Text>
    </Box>
  );
}

type VerifyCurrentDeviceTileProps = {
  secretStorageKeyId: string;
  secretStorageKeyContent: AesHmacSha2KeyDescription;
};
export function VerifyCurrentDeviceTile({
  secretStorageKeyId,
  secretStorageKeyContent,
}: VerifyCurrentDeviceTileProps) {
  const { t } = useTranslation();
  const [learnMore, setLearnMore] = useState(false);

  const [manualVerification, setManualVerification] = useState(false);
  const handleCancelVerification = () => setManualVerification(false);

  return (
    <>
      <InfoCard
        variant="Critical"
        title={t('features:settings.devices.unverified')}
        description={
          <>
            {t('features:settings.devices.start_verification')}{' '}
            <Text as="a" size="T200" onClick={() => setLearnMore(!learnMore)}>
              <b>{learnMore ? t('features:settings.devices.view_less') : t('features:settings.devices.learn_more')}</b>
            </Text>
          </>
        }
        after={
          !manualVerification && (
            <Button
              size="300"
              variant="Critical"
              fill="Soft"
              radii="300"
              outlined
              onClick={() => setManualVerification(true)}
            >
              <Text as="span" size="B300">
                {t('features:settings.devices.verify_manually')}
              </Text>
            </Button>
          )
        }
      >
        {learnMore && <LearnStartVerificationFromOtherDevice />}
      </InfoCard>
      {manualVerification && (
        <ManualVerificationTile
          secretStorageKeyId={secretStorageKeyId}
          secretStorageKeyContent={secretStorageKeyContent}
          options={
            <Chip
              type="button"
              variant="Secondary"
              fill="Soft"
              radii="Pill"
              onClick={handleCancelVerification}
            >
              <Icon size="100" src={Icons.Cross} />
            </Chip>
          }
        />
      )}
    </>
  );
}

type VerifyOtherDeviceTileProps = {
  deviceId: string;
};
export function VerifyOtherDeviceTile({ deviceId }: VerifyOtherDeviceTileProps) {
  const { t } = useTranslation();
  const ct = useClient();
  const [requestState, setRequestState] = useState<
    AsyncState<InboundVerification | OutboundVerification, Error>
  >({
    status: AsyncStatus.Idle,
  });

  const requestVerification = useAsync(
    useCallback(async () => {
      const r = await ct.machine.verificationManager.requestDeviceVerification(
        ct.session.userId,
        deviceId,
        ['m.sas.v1']
      );
      return r;
    }, [ct, deviceId]),
    setRequestState
  );

  const handleExit = useCallback(() => {
    setRequestState({
      status: AsyncStatus.Idle,
    });
  }, []);

  const requesting = requestState.status === AsyncStatus.Loading;
  return (
    <InfoCard
      variant="Warning"
      title={t('features:settings.devices.unverified')}
      description={t('features:settings.devices.verify_device_identity')}
      after={
        <Button
          size="300"
          variant="Warning"
          radii="300"
          onClick={requestVerification}
          before={requesting && <Spinner size="100" variant="Warning" fill="Solid" />}
          disabled={requesting}
        >
          <Text as="span" size="B300">
            {t('features:settings.devices.verify')}
          </Text>
        </Button>
      }
    >
      {requestState.status === AsyncStatus.Error && (
        <Text size="T200">{requestState.error.message}</Text>
      )}
      {requestState.status === AsyncStatus.Success && (
        <DeviceVerification request={requestState.data} onExit={handleExit} />
      )}
    </InfoCard>
  );
}

export function DeviceVerificationOptions({ enabled }: { enabled: boolean }) {
  const { t } = useTranslation();
  const [menuCords, setMenuCords] = useState<RectCords>();

  const [reset, setReset] = useState(false);
  const [setup, setSetup] = useState(false);

  const handleCancel = useCallback(() => {
    setReset(false);
    setSetup(false);
  }, []);

  const handleMenu: MouseEventHandler<HTMLButtonElement> = (event) => {
    setMenuCords(event.currentTarget.getBoundingClientRect());
  };

  const handleReset = () => {
    setMenuCords(undefined);
    setReset(true);
  };
  const handleEnable = () => {
    setSetup(true);
  };

  return (
    <>
      {enabled ? (
        <IconButton
          aria-pressed={!!menuCords}
          variant="SurfaceVariant"
          size="300"
          radii="300"
          onClick={handleMenu}
        >
          <Icon size="100" src={Icons.VerticalDots} />
        </IconButton>
      ) : (
        <Button size="300" radii="300" onClick={handleEnable}>
          <Text as="span" size="B300">
            {t('features:settings.devices.enable')}
          </Text>
        </Button>
      )}
      <PopOut
        anchor={menuCords}
        offset={5}
        position="Bottom"
        align="Center"
        content={
          <FocusTrap
            focusTrapOptions={{
              initialFocus: false,
              onDeactivate: () => setMenuCords(undefined),
              clickOutsideDeactivates: true,
              isKeyForward: (evt: KeyboardEvent) =>
                evt.key === 'ArrowDown' || evt.key === 'ArrowRight',
              isKeyBackward: (evt: KeyboardEvent) =>
                evt.key === 'ArrowUp' || evt.key === 'ArrowLeft',
              escapeDeactivates: stopPropagation,
            }}
          >
            <Menu>
              <Box direction="Column" gap="100" style={{ padding: config.space.S100 }}>
                <MenuItem
                  variant="Critical"
                  onClick={handleReset}
                  size="300"
                  radii="300"
                  fill="None"
                >
                  <Text as="span" size="T300" truncate>
                    {t('features:settings.devices.reset')}
                  </Text>
                </MenuItem>
              </Box>
            </Menu>
          </FocusTrap>
        }
      />
      {setup && (
        <Overlay open backdrop={<OverlayBackdrop />}>
          <OverlayCenter>
            <FocusTrap
              focusTrapOptions={{
                initialFocus: false,
                clickOutsideDeactivates: false,
                escapeDeactivates: false,
              }}
            >
              <DeviceVerificationSetup onCancel={handleCancel} />
            </FocusTrap>
          </OverlayCenter>
        </Overlay>
      )}
      {reset && (
        <Overlay open backdrop={<OverlayBackdrop />}>
          <OverlayCenter>
            <FocusTrap
              focusTrapOptions={{
                initialFocus: false,
                clickOutsideDeactivates: false,
                escapeDeactivates: false,
              }}
            >
              <DeviceVerificationReset onCancel={handleCancel} />
            </FocusTrap>
          </OverlayCenter>
        </Overlay>
      )}
    </>
  );
}
