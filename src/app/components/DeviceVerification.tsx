/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import React, { CSSProperties, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  config,
  Dialog,
  Header,
  Icon,
  IconButton,
  Icons,
  Overlay,
  OverlayBackdrop,
  OverlayCenter,
  Spinner,
  Text,
} from 'folds';
import FocusTrap from 'focus-trap-react';
import {
  CancelableVerificationStage,
  CancelVerificationStage,
  DoneVerificationStage,
  InboundRequestStage,
  InboundVerification,
  OutboundRequestStage,
  OutboundVerification,
  ReadyVerificationStage,
  SasAcceptStage,
  SasCancelState,
  SasMethod,
  SasStartStage,
  StartVerificationStage,
} from 'neurone/lib/crypto/machine/verification';
import { useVerificationRequestReceived } from '../hooks/useVerificationRequest';
import { AsyncStatus, useAsyncCallback } from '../hooks/useAsyncCallback';
import { ContainerColor } from '../styles/ContainerColor.css';
import { useObservableValue } from '../hooks/useObservableValue';

const DialogHeaderStyles: CSSProperties = {
  padding: `0 ${config.space.S200} 0 ${config.space.S400}`,
  borderBottomWidth: config.borderWidth.B300,
};

type WaitingMessageProps = {
  message: string;
};
function WaitingMessage({ message }: WaitingMessageProps) {
  return (
    <Box alignItems="Center" gap="200">
      <Spinner variant="Secondary" size="200" />
      <Text size="T300">{message}</Text>
    </Box>
  );
}

type VerificationUnexpectedProps = { message: string; onClose: () => void };
function VerificationUnexpected({ message, onClose }: VerificationUnexpectedProps) {
  const { t } = useTranslation();
  return (
    <Box direction="Column" gap="400">
      <Text>{message}</Text>
      <Button variant="Secondary" fill="Soft" onClick={onClose}>
        <Text size="B400">{t('components:close')}</Text>
      </Button>
    </Box>
  );
}

function VerificationWaitAccept() {
  const { t } = useTranslation();
  return (
    <Box direction="Column" gap="400">
      <Text>{t('components:please_accept_the_request')}</Text>
      <WaitingMessage message={t('components:waiting_for_request_to_be_accepted')} />
    </Box>
  );
}

type VerificationAcceptProps = {
  stage: InboundRequestStage;
};
function VerificationAccept({ stage }: VerificationAcceptProps) {
  const { t } = useTranslation();
  const [acceptState, accept] = useAsyncCallback(
    useCallback(() => stage.ready(['m.sas.v1']), [stage])
  );

  const accepting = acceptState.status === AsyncStatus.Loading;
  return (
    <Box direction="Column" gap="400">
      <Text>{t('components:click_accept_to_start_the_verification')}</Text>
      <Button
        variant="Primary"
        fill="Solid"
        onClick={accept}
        before={accepting && <Spinner size="100" variant="Primary" fill="Solid" />}
        disabled={accepting}
      >
        <Text size="B400">{t('components:accept')}</Text>
      </Button>
    </Box>
  );
}

function VerificationWaitStart() {
  const { t } = useTranslation();
  return (
    <Box direction="Column" gap="400">
      <Text>{t('components:verification_request_has_been_accepted')}</Text>
      <WaitingMessage message={t('components:waiting_for_the_response')} />
    </Box>
  );
}

type VerificationStartProps = {
  stage: ReadyVerificationStage;
};
function AutoVerificationStart({ stage }: VerificationStartProps) {
  const { t } = useTranslation();
  useEffect(() => {
    stage.startSas();
  }, [stage]);

  return (
    <Box direction="Column" gap="400">
      <WaitingMessage message={t('components:starting_verification_using_emoji_comparison')} />
    </Box>
  );
}

function CompareEmoji({ stage }: { stage: SasAcceptStage }) {
  const { t } = useTranslation();
  const [confirmState, confirm] = useAsyncCallback(useCallback(() => stage.match(), [stage]));

  const confirming =
    confirmState.status === AsyncStatus.Loading || confirmState.status === AsyncStatus.Success;

  return (
    <Box direction="Column" gap="400">
      <Text>{t('components:confirm_the_emoji_below')}</Text>
      <Box
        className={ContainerColor({ variant: 'SurfaceVariant' })}
        style={{
          borderRadius: config.radii.R400,
          padding: config.space.S500,
        }}
        gap="700"
        wrap="Wrap"
        justifyContent="Center"
      >
        {stage.emoji?.map((emoji, index) => (
          <Box
            // eslint-disable-next-line react/no-array-index-key
            key={`${emoji.description}${index}`}
            direction="Column"
            gap="100"
            justifyContent="Center"
            alignItems="Center"
          >
            <Text size="H1">{emoji.emoji}</Text>
            <Text size="T200">{emoji.description}</Text>
          </Box>
        ))}
      </Box>
      <Box direction="Column" gap="200">
        <Button
          variant="Primary"
          fill="Soft"
          onClick={confirm}
          disabled={confirming}
          before={confirming && <Spinner size="100" variant="Primary" />}
        >
          <Text size="B400">{t('components:they_match')}</Text>
        </Button>
        <Button
          variant="Primary"
          fill="Soft"
          onClick={() => stage.mismatch()}
          disabled={confirming}
        >
          <Text size="B400">{t('components:do_not_match')}</Text>
        </Button>
      </Box>
    </Box>
  );
}

type SasVerificationProps = {
  sas: SasMethod;
  onCancel: () => void;
};
function SasVerification({ sas, onCancel }: SasVerificationProps) {
  const { t } = useTranslation();
  const stage = useObservableValue(sas.stage);

  useEffect(() => {
    if (stage instanceof SasStartStage) {
      stage.accept();
    }
    if (stage instanceof SasCancelState) {
      onCancel();
    }
  }, [stage, onCancel]);

  if (stage instanceof SasAcceptStage && stage.emoji) {
    return <CompareEmoji stage={stage} />;
  }

  return (
    <Box direction="Column" gap="400">
      <WaitingMessage message={t('components:starting_verification_using_emoji_comparison')} />
    </Box>
  );
}

type VerificationDoneProps = {
  onExit: () => void;
};
function VerificationDone({ onExit }: VerificationDoneProps) {
  const { t } = useTranslation();
  return (
    <Box direction="Column" gap="400">
      <div>
        <Text>{t('components:your_device_is_verified')}</Text>
      </div>
      <Button variant="Primary" fill="Solid" onClick={onExit}>
        <Text size="B400">{t('components:okay')}</Text>
      </Button>
    </Box>
  );
}

type VerificationCanceledProps = {
  stage: CancelVerificationStage;
  onClose: () => void;
};
function VerificationCanceled({ stage, onClose }: VerificationCanceledProps) {
  const { t } = useTranslation();
  return (
    <Box direction="Column" gap="400">
      <Text>{t('components:verification_has_been_canceled')} {stage.reason}</Text>
      <Button variant="Secondary" fill="Soft" onClick={onClose}>
        <Text size="B400">{t('components:close')}</Text>
      </Button>
    </Box>
  );
}

type DeviceVerificationProps = {
  request: InboundVerification | OutboundVerification;
  onExit: () => void;
};
export function DeviceVerification({ request, onExit }: DeviceVerificationProps) {
  const { t } = useTranslation();
  const stage = useObservableValue(request.stage);

  const handleCancel = useCallback(() => {
    if (stage instanceof CancelableVerificationStage) {
      stage.cancel();
    }
    onExit();
  }, [stage, onExit]);

  return (
    <Overlay open backdrop={<OverlayBackdrop />}>
      <OverlayCenter>
        <FocusTrap
          focusTrapOptions={{
            initialFocus: false,
            clickOutsideDeactivates: false,
            escapeDeactivates: false,
          }}
        >
          <Dialog variant="Surface">
            <Header style={DialogHeaderStyles} variant="Surface" size="500">
              <Box grow="Yes">
                <Text size="H4">{t('components:device_verification')}</Text>
              </Box>
              <IconButton size="300" radii="300" onClick={handleCancel}>
                <Icon src={Icons.Cross} />
              </IconButton>
            </Header>
            <Box style={{ padding: config.space.S400 }} direction="Column" gap="400">
              {stage instanceof InboundRequestStage && <VerificationAccept stage={stage} />}
              {stage instanceof OutboundRequestStage && <VerificationWaitAccept />}
              {stage instanceof ReadyVerificationStage &&
                (request instanceof OutboundVerification ? (
                  <AutoVerificationStart stage={stage} />
                ) : (
                  <VerificationWaitStart />
                ))}
              {stage instanceof StartVerificationStage &&
                (stage.method ? (
                  <SasVerification sas={stage.method} onCancel={handleCancel} />
                ) : (
                  <VerificationUnexpected
                    message={t('components:unexpected_error_verification_is_started')}
                    onClose={handleCancel}
                  />
                ))}

              {stage instanceof DoneVerificationStage && <VerificationDone onExit={onExit} />}
              {stage instanceof CancelVerificationStage && (
                <VerificationCanceled stage={stage} onClose={handleCancel} />
              )}
            </Box>
          </Dialog>
        </FocusTrap>
      </OverlayCenter>
    </Overlay>
  );
}

export function ReceiveSelfDeviceVerification() {
  const [request, setRequest] = useState<InboundVerification | OutboundVerification>();

  useVerificationRequestReceived(setRequest);

  const handleExit = useCallback(() => {
    setRequest(undefined);
  }, []);

  if (!request) return null;

  if (!request.selfVerification) {
    return null;
  }

  return <DeviceVerification request={request} onExit={handleExit} />;
}
