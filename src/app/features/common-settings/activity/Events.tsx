/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import React, { MouseEventHandler, ReactNode, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import {
  Box,
  Chip,
  color,
  config,
  Icons,
  MainColor,
  Modal,
  Overlay,
  OverlayBackdrop,
  OverlayCenter,
  Text,
} from 'folds';
import type { ClientEventWithoutRoomId } from 'neurone/lib/api/types';
import { ObjectReader } from 'neurone/lib/utils';
import FocusTrap from 'focus-trap-react';
import { rContent, rRelatesTo, rUnsigned } from '../../../../client/reader';
import { useRoomMembersAPI } from '../../../hooks/useRoomMembers';
import { getPowerLevelTag, usePowerLevelTagsContext } from '../../../hooks/usePowerLevelTags';
import { ActivityMessage } from './ActivityMessage';
import { Username, UsernameBold } from '../../../components/message';
import { Code } from '../../../styles/CustomHtml.css';
import { ImageViewer } from '../../../components/image-viewer';
import { mxcToHttp } from '../../../../client/mxcToHttp';
import { useClient } from '../../../hooks/useClient';
import { useMediaAuthentication } from '../../../hooks/useMediaAuthentication';
import { stopPropagation } from '../../../utils/keyboard';
import { CutoutCard } from '../../../components/cutout-card';
import { useGetRoomName } from '../../../hooks/storage/useGetRoomName';
import { useRoomHeroes } from '../../../hooks/storage/useRoomHeros';
import { useOpenUserRoomProfile } from '../../../state/hooks/userRoomProfile';
import { useRoom } from '../../../hooks/useRoom';
import { useSpaceOptionally } from '../../../hooks/useSpace';

function MxcViewer({ mxc, onClose }: { mxc: string; onClose: () => void }) {
  const { t } = useTranslation();
  const ct = useClient();
  const useAuthentication = useMediaAuthentication();

  return (
    <Overlay open backdrop={<OverlayBackdrop />}>
      <OverlayCenter>
        <FocusTrap
          focusTrapOptions={{
            initialFocus: false,
            onDeactivate: () => onClose(),
            clickOutsideDeactivates: true,
            escapeDeactivates: stopPropagation,
          }}
        >
          <Modal size="500" onContextMenu={(evt: any) => evt.stopPropagation()}>
            <ImageViewer
              src={mxcToHttp(ct.session.baseUrl, mxc, useAuthentication).url()}
              alt={t('features:common-settings.activity.room_avatar')}
              requestClose={onClose}
            />
          </Modal>
        </FocusTrap>
      </OverlayCenter>
    </Overlay>
  );
}

type EventProps = {
  event: ClientEventWithoutRoomId;
  getUsernameColor: (userId: string) => string | undefined;
};

export function RoomCreate({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Primary"
      iconSrc={Icons.Plus}
      text={t('features:common-settings.activity.created_the_room')}
    />
  );
}

export function RoomNameChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const name = ObjectReader.string(event.content, 'name');
  const prevName = ObjectReader.string(rUnsigned.prevContent(event), 'name');

  let text: ReactNode = t('features:common-settings.activity.removed_the_room_name');
  if (name) {
    text = prevName ? (
      <Trans
        i18nKey="features:common-settings.activity.changed_the_room_name_from_to"
        values={{ previous: prevName, current: name }}
        components={{ bold: <b /> }}
      />
    ) : (
      <Trans
        i18nKey="features:common-settings.activity.set_the_room_name_to"
        values={{ name }}
        components={{ bold: <b /> }}
      />
    );
  }

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Primary"
      iconSrc={Icons.Pencil}
      text={text}
    />
  );
}

export function RoomTopicChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const topic = ObjectReader.string(event.content, 'topic');
  const prevTopic = ObjectReader.string(rUnsigned.prevContent(event), 'topic');

  let text: ReactNode = t('features:common-settings.activity.removed_the_room_topic');
  if (topic) {
    text = prevTopic ? (
      <Trans
        i18nKey="features:common-settings.activity.changed_the_room_topic_from_to"
        values={{ previous: prevTopic, current: topic }}
        components={{ bold: <b /> }}
      />
    ) : (
      <Trans
        i18nKey="features:common-settings.activity.set_the_room_topic_to"
        values={{ topic }}
        components={{ bold: <b /> }}
      />
    );
  }

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Primary"
      iconSrc={Icons.Pencil}
      text={text}
    />
  );
}

export function RoomAvatarChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const [viewerMxc, setViewer] = useState<string>();

  const avatarMxc = ObjectReader.string(event.content, 'url');
  const prevAvatarMxc = ObjectReader.string(rUnsigned.prevContent(event), 'url');

  let text = t('features:common-settings.activity.removed_the_room_avatar');
  if (avatarMxc) {
    text = prevAvatarMxc
      ? t('features:common-settings.activity.changed_the_room_avatar')
      : t('features:common-settings.activity.set_the_room_avatar');
  }

  return (
    <>
      <ActivityMessage
        event={event}
        getUsernameColor={getUsernameColor}
        variant="Primary"
        iconSrc={Icons.Photo}
        text={
          <>
            {text}{' '}
            {avatarMxc && (
              <Chip variant="Primary" fill="None" radii="Pill" onClick={() => setViewer(avatarMxc)}>
                <Text as="span" size="L400">
                  {t('features:common-settings.activity.view')}
                </Text>
              </Chip>
            )}
            {prevAvatarMxc && (
              <Chip
                variant="Primary"
                fill="None"
                radii="Pill"
                onClick={() => setViewer(prevAvatarMxc)}
              >
                <Text as="span" size="L400">
                  {t('features:common-settings.activity.old')}
                </Text>
              </Chip>
            )}
          </>
        }
      />
      {viewerMxc && <MxcViewer mxc={viewerMxc} onClose={() => setViewer(undefined)} />}
    </>
  );
}

export function CanonicalAliasChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const prev = rUnsigned.prevContent(event);
  const alias = ObjectReader.string(event.content, 'alias');
  const prevAlias = ObjectReader.string(prev, 'alias');
  const alt =
    ObjectReader.array(event.content, 'alt_aliases')?.filter((i) => typeof i === 'string') ?? [];
  const prevAlt =
    ObjectReader.array(prev, 'alt_aliases')?.filter((i) => typeof i === 'string') ?? [];
  const added = alt.filter((a) => !prevAlt.includes(a));
  const removed = prevAlt.filter((a) => !alt.includes(a));

  let text: ReactNode;
  if (alias !== prevAlias) {
    text = alias ? (
      <Trans
        i18nKey="features:common-settings.activity.set_the_main_address_to"
        values={{ address: alias }}
        components={{ bold: <b /> }}
      />
    ) : t('features:common-settings.activity.removed_the_main_address');
  } else if (added.length) {
    text = (
      <Trans
        i18nKey="features:common-settings.activity.added_alternative_address"
        values={{ addresses: added.join(', ') }}
        components={{ bold: <b /> }}
      />
    );
  } else if (removed.length) {
    text = (
      <Trans
        i18nKey="features:common-settings.activity.removed_alternative_address"
        values={{ addresses: removed.join(', ') }}
        components={{ bold: <b /> }}
      />
    );
  } else {
    text = t('features:common-settings.activity.updated_the_room_addresses');
  }

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Secondary"
      iconSrc={Icons.Link}
      text={text}
    />
  );
}

const JOIN_RULES: Record<string, string> = {
  public: 'public',
  invite: 'invite_only',
  knock: 'knock_invite',
  restricted: 'space_members',
  knock_restricted: 'space_members_or_knock',
  private: 'invite_only',
};

export function JoinRulesChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const rule = ObjectReader.string(event.content, 'join_rule') ?? 'unknown';
  const ruleLabel = JOIN_RULES[rule]
    ? t(`features:common-settings.activity.join_rule.${JOIN_RULES[rule]}`)
    : rule;

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Secondary"
      iconSrc={rule === 'public' ? Icons.Globe : Icons.Lock}
      text={
        <Trans
          i18nKey="features:common-settings.activity.changed_room_access_to"
          values={{ rule: ruleLabel }}
          components={{ bold: <b /> }}
        />
      }
    />
  );
}

const HISTORY: Record<string, string> = {
  invited: 'after_invite',
  joined: 'after_join',
  shared: 'all_messages',
  world_readable: 'all_messages_guests',
};

export function HistoryVisibilityChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const v = ObjectReader.string(event.content, 'history_visibility') ?? 'unknown';
  const visibility = HISTORY[v]
    ? t(`features:common-settings.activity.history_visibility.${HISTORY[v]}`)
    : v;

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Secondary"
      iconSrc={Icons.Message}
      text={
        <Trans
          i18nKey="features:common-settings.activity.changed_message_history_visibility_to"
          values={{ visibility }}
          components={{ bold: <b /> }}
        />
      }
    />
  );
}

export function GuestAccessChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Secondary"
      iconSrc={Icons.HashGlobe}
      text={
        ObjectReader.string(event.content, 'guest_access') === 'can_join'
          ? t('features:common-settings.activity.allowed_guests_to_join')
          : t('features:common-settings.activity.blocked_guests_from_joining')
      }
    />
  );
}

export function EncryptionEnabled({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Warning"
      iconSrc={Icons.Shield}
      text={t('features:common-settings.activity.turned_on_end_to_end_encryption')}
    />
  );
}

export function PinnedEventsChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const prevContent = rUnsigned.prevContent(event);
  const prev =
    ObjectReader.array(prevContent, 'pinned')?.filter((i) => typeof i === 'string') ?? [];
  const now =
    ObjectReader.array(event.content, 'pinned')?.filter((i) => typeof i === 'string') ?? [];
  const added = now.filter((id) => !prev.includes(id)).length;
  const removed = prev.filter((id) => !now.includes(id)).length;

  let text = t('features:common-settings.activity.updated_the_pinned_messages');
  if (added && !removed) text = t('features:common-settings.activity.messages_pinned', { count: added });
  else if (removed && !added)
    text = t('features:common-settings.activity.messages_unpinned', { count: removed });

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Secondary"
      iconSrc={Icons.Pin}
      text={text}
    />
  );
}

export function ServerAclChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const { content } = event;
  const prevContent = rUnsigned.prevContent(event);

  const allowIP = ObjectReader.boolean(content, 'allow_ip_literals');
  const prevAllowIP = ObjectReader.boolean(prevContent, 'allow_ip_literals');

  const allow = ObjectReader.array(content, 'allow')?.filter((i) => typeof i === 'string') ?? [];
  const deny = ObjectReader.array(content, 'deny')?.filter((i) => typeof i === 'string') ?? [];
  const prevAllow =
    ObjectReader.array(prevContent, 'allow')?.filter((i) => typeof i === 'string') ?? [];
  const prevDeny =
    ObjectReader.array(prevContent, 'deny')?.filter((i) => typeof i === 'string') ?? [];

  const addedAllow = allow.filter((i) => !prevAllow.includes(i));
  const removedAllow = prevAllow.filter((i) => !allow.includes(i));

  const addedDeny = deny.filter((i) => !prevDeny.includes(i));
  const removedDeny = prevDeny.filter((i) => !deny.includes(i));

  const hasAllowIPChange = allowIP !== prevAllowIP;

  const hasChanges =
    hasAllowIPChange ||
    addedAllow.length > 0 ||
    removedAllow.length > 0 ||
    addedDeny.length > 0 ||
    removedDeny.length > 0;

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Warning"
      iconSrc={Icons.Server}
      text={t('features:common-settings.activity.changed_the_server_access_control')}
    >
      <CutoutCard variant="SurfaceVariant" style={{ padding: config.space.S200 }}>
        {!hasChanges ? (
          <Text size="T200">{t('features:common-settings.activity.no_changes_detected')}</Text>
        ) : (
          <>
            {hasAllowIPChange && (
              <>
                <Text size="L400">{t('features:common-settings.activity.ip_literals')}</Text>
                <Text size="T200">
                  {allowIP
                    ? t('features:common-settings.activity.enabled')
                    : t('features:common-settings.activity.disabled')}
                </Text>
              </>
            )}

            {(addedAllow.length > 0 || removedAllow.length > 0) && (
              <>
                <Text size="L400">{t('features:common-settings.activity.allowed_addresses')}</Text>
                {addedAllow.map((item) => (
                  <Text style={{ color: color.Success.Main }} size="T200" key={`allow-add-${item}`}>
                    + {item}
                  </Text>
                ))}
                {removedAllow.map((item) => (
                  <Text
                    style={{ color: color.Critical.Main }}
                    size="T200"
                    key={`allow-remove-${item}`}
                  >
                    − {item}
                  </Text>
                ))}
              </>
            )}

            {(addedDeny.length > 0 || removedDeny.length > 0) && (
              <>
                <Text size="L400">{t('features:common-settings.activity.denied_addresses')}</Text>
                {addedDeny.map((item) => (
                  <Text style={{ color: color.Success.Main }} size="T200" key={`deny-add-${item}`}>
                    + {item}
                  </Text>
                ))}
                {removedDeny.map((item) => (
                  <Text
                    style={{ color: color.Critical.Main }}
                    size="T200"
                    key={`deny-remove-${item}`}
                  >
                    − {item}
                  </Text>
                ))}
              </>
            )}
          </>
        )}
      </CutoutCard>
    </ActivityMessage>
  );
}

export function RoomTombstone({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const body = ObjectReader.string(event.content, 'body');
  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Critical"
      iconSrc={Icons.Prohibited}
      text={t('features:common-settings.activity.upgraded_this_room', { body: body ? `: ${body}` : '' })}
    />
  );
}

export function SpaceChildChange({ event, getUsernameColor }: EventProps) {
  const removed = Object.keys(event.content).length === 0;

  const stateKey = 'state_key' in event ? event.state_key : undefined;

  const getRoomHeroes = useRoomHeroes();
  const getRoomName = useGetRoomName(getRoomHeroes);

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Secondary"
      iconSrc={Icons.Hash}
      text={
        <Trans
          i18nKey={removed
            ? 'features:common-settings.activity.removed_room_from_the_space'
            : 'features:common-settings.activity.added_room_to_the_space'}
          values={{ room: stateKey ? getRoomName(stateKey) : stateKey }}
          components={{ bold: <b /> }}
        />
      }
    />
  );
}

export function SpaceParentChange({ event, getUsernameColor }: EventProps) {
  const removed = Object.keys(event.content).length === 0;
  const stateKey = 'state_key' in event ? event.state_key : undefined;

  const getRoomHeroes = useRoomHeroes();
  const getRoomName = useGetRoomName(getRoomHeroes);

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Secondary"
      iconSrc={Icons.Space}
      text={
        <Trans
          i18nKey={removed
            ? 'features:common-settings.activity.unlinked_this_room_from_space'
            : 'features:common-settings.activity.linked_this_room_to_space'}
          values={{ space: stateKey ? getRoomName(stateKey) : stateKey }}
          components={{ bold: <b /> }}
        />
      }
    />
  );
}

export function RoomRedaction({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const reason = ObjectReader.string(event.content, 'reason');
  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Critical"
      iconSrc={Icons.Delete}
      text={t('features:common-settings.activity.removed_a_message', {
        reason: reason ? t('features:common-settings.activity.reason_in_parentheses', { reason }) : '',
      })}
    />
  );
}

function ProfileChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const [viewerMxc, setViewer] = useState<string>();

  const prev = rUnsigned.prevContent(event);

  const prevName = ObjectReader.string(prev, 'displayname');
  const name = ObjectReader.string(event.content, 'displayname');

  const prevAvatar = ObjectReader.string(prev, 'avatar_url');
  const avatar = ObjectReader.string(event.content, 'avatar_url');

  const nameChange = name !== prevName;
  const avatarChange = avatar !== prevAvatar;

  let avatarText: ReactNode = t('features:common-settings.activity.changed_their_profile_picture');
  if (avatarChange) {
    if (!avatar) avatarText = t('features:common-settings.activity.removed_their_profile_picture');
    else
      avatarText = (
        <>
          {t(
            !prevAvatar
              ? 'features:common-settings.activity.set_their_profile_picture'
              : 'features:common-settings.activity.changed_their_profile_picture'
          )}{' '}
          {avatar && (
            <Chip variant="Primary" fill="None" radii="Pill" onClick={() => setViewer(avatar)}>
              <Text as="span" size="L400">
                {t('features:common-settings.activity.view')}
              </Text>
            </Chip>
          )}
        </>
      );
  }

  let text: ReactNode = t('features:common-settings.activity.changed_their_profile');
  if (nameChange) {
    if (!name) text = t('features:common-settings.activity.removed_their_display_name');
    else if (!prevName)
      text = (
        <Trans
          i18nKey="features:common-settings.activity.set_their_display_name_to"
          values={{ name }}
          components={{ bold: <b /> }}
        />
      );
    else
      text = (
        <Trans
          i18nKey="features:common-settings.activity.changed_their_display_name_from_to"
          values={{ previous: prevName, current: name }}
          components={{ bold: <b /> }}
        />
      );
  }

  let iconSrc = Icons.User;
  if (nameChange) iconSrc = Icons.Mention;
  if (avatarChange) iconSrc = Icons.Photo;
  if (nameChange && avatarChange) iconSrc = Icons.User;

  return (
    <>
      <ActivityMessage
        event={event}
        getUsernameColor={getUsernameColor}
        variant="Primary"
        iconSrc={iconSrc}
        text={
          <>
            {!nameChange && !avatarChange &&
              t('features:common-settings.activity.did_not_change_their_profile')}
            {nameChange ? text : undefined}
            {nameChange && avatarChange ? ' & ' : undefined}
            {avatarChange ? avatarText : undefined}
          </>
        }
      />
      {viewerMxc && <MxcViewer mxc={viewerMxc} onClose={() => setViewer(undefined)} />}
    </>
  );
}

export function RoomMemberChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const membersAPI = useRoomMembersAPI();
  const stateKey = 'state_key' in event ? event.state_key : undefined;

  const target = stateKey ?? event.sender;
  const self = event.sender === target;

  const membership = ObjectReader.string(event.content, 'membership');
  const reason = ObjectReader.string(event.content, 'reason');
  const prev = rUnsigned.prevContent(event);
  const prevMembership = ObjectReader.string(prev, 'membership');

  let iconSrc = Icons.ArrowRight;
  let variant: MainColor = 'Success';
  let text: ReactNode = null;

  const roomId = useRoom();
  const spaceId = useSpaceOptionally();
  const openProfile = useOpenUserRoomProfile();

  const handleUsernameClick: MouseEventHandler<HTMLButtonElement> = (e) => {
    const cords = e.currentTarget.getBoundingClientRect();
    const userId = e.currentTarget.getAttribute('data-user-id');
    if (!userId) return;
    openProfile(roomId, spaceId, userId, cords);
  };

  const getTarget = (tUserId: string) => (
    <Username
      as="button"
      data-user-id={tUserId}
      onClick={handleUsernameClick}
      style={{ color: getUsernameColor(tUserId) }}
    >
      <UsernameBold>{membersAPI.getName(tUserId)}</UsernameBold>
    </Username>
  );

  if (membership === 'join' && prevMembership === 'join') {
    return <ProfileChange event={event} getUsernameColor={getUsernameColor} />;
  }

  if (membership === 'join') {
    if (prevMembership === 'invite') {
      text = t('features:common-settings.activity.accepted_the_invitation');
    } else {
      text = t('features:common-settings.activity.joined_the_room');
    }
  } else if (membership === 'invite') {
    iconSrc = Icons.Mail;
    text = <Trans i18nKey="features:common-settings.activity.invited_user" components={{ user: getTarget(target) }} />;
  } else if (membership === 'knock') {
    iconSrc = Icons.MailPlus;
    text = t('features:common-settings.activity.asked_to_join_the_room');
  } else if (membership === 'ban') {
    iconSrc = Icons.NoEntry;
    variant = 'Critical';
    text = <Trans i18nKey="features:common-settings.activity.banned_user" components={{ user: getTarget(target) }} />;
  } else if (membership === 'leave') {
    iconSrc = Icons.ArrowLeft;
    variant = 'Warning';
    if (self) {
      variant = 'Secondary';
      if (prevMembership === 'invite') text = t('features:common-settings.activity.rejected_the_invitation');
      else if (prevMembership === 'knock') text = t('features:common-settings.activity.withdrew_their_request_to_join');
      else text = t('features:common-settings.activity.left_the_room');
    } else if (prevMembership === 'ban') {
      text = <Trans i18nKey="features:common-settings.activity.unbanned_user" components={{ user: getTarget(target) }} />;
    } else if (prevMembership === 'invite') {
      text = <Trans i18nKey="features:common-settings.activity.revoked_invitation_of_user" components={{ user: getTarget(target) }} />;
    } else if (prevMembership === 'knock') {
      text = <Trans i18nKey="features:common-settings.activity.declined_join_request_of_user" components={{ user: getTarget(target) }} />;
    } else {
      text = <Trans i18nKey="features:common-settings.activity.kicked_user" components={{ user: getTarget(target) }} />;
    }
  }

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant={variant}
      iconSrc={iconSrc}
      text={
        <>
          {text}
          {reason
            ? t('features:common-settings.activity.reason_in_parentheses', { reason })
            : ''}
        </>
      }
    />
  );
}

const POWER_LEVEL_ACTIONS: Record<string, string> = {
  users_default: 'default_user_power_level',
  events_default: 'send_messages',
  state_default: 'change_room_state',
  ban: 'ban_members',
  kick: 'kick_members',
  redact: 'remove_messages',
  invite: 'invite_members',
};

export function PowerLevelsChange({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const membersAPI = useRoomMembersAPI();
  const prev = rUnsigned.prevContent(event);

  const powerLevelTags = usePowerLevelTagsContext();

  const { content } = event;

  const roomId = useRoom();
  const spaceId = useSpaceOptionally();
  const openProfile = useOpenUserRoomProfile();

  const handleUsernameClick: MouseEventHandler<HTMLButtonElement> = (e) => {
    const cords = e.currentTarget.getBoundingClientRect();
    const userId = e.currentTarget.getAttribute('data-user-id');
    if (!userId) return;
    openProfile(roomId, spaceId, userId, cords);
  };

  const getTarget = (tUserId: string) => (
    <Username
      as="button"
      data-user-id={tUserId}
      onClick={handleUsernameClick}
      style={{ color: getUsernameColor(tUserId) }}
    >
      <UsernameBold>{membersAPI.getName(tUserId)}</UsernameBold>
    </Username>
  );

  if (!prev) {
    return (
      <ActivityMessage
        event={event}
        getUsernameColor={getUsernameColor}
        variant="Secondary"
        iconSrc={Icons.Lock}
        text={t('features:common-settings.activity.set_the_power_levels')}
      />
    );
  }

  const getLevelName = (level: number) => getPowerLevelTag(powerLevelTags, level).name;

  const actionChanges: ReactNode[] = [];

  Object.entries(POWER_LEVEL_ACTIONS).forEach(([key, label]) => {
    const from = ObjectReader.number(prev, key);
    const to = ObjectReader.number(content, key);

    if (from === to) return;

    actionChanges.push(
      <Text size="T200" key={key}>
        {t(`features:common-settings.activity.power_level_action.${label}`)}: {from ?? 0}{' '}
        {t('features:common-settings.activity.to')} {to ?? 0}
      </Text>
    );
  });

  // Event-specific power levels
  const prevEvents = (ObjectReader.object(prev, 'events') ?? {}) as Record<string, unknown>;
  const newEvents = (ObjectReader.object(content, 'events') ?? {}) as Record<string, unknown>;

  const eventChanges: ReactNode[] = [];

  new Set([...Object.keys(prevEvents), ...Object.keys(newEvents)]).forEach((type) => {
    if (prevEvents[type] === newEvents[type]) return;

    eventChanges.push(
      <Text size="T200" key={type}>
        <code>{type}</code>: {String(prevEvents[type] ?? t('features:common-settings.activity.default'))}{' '}
        {t('features:common-settings.activity.to')}{' '}
        {String(newEvents[type] ?? t('features:common-settings.activity.default'))}
      </Text>
    );
  });

  // Per-user power levels
  const prevUsers = (ObjectReader.object(prev, 'users') ?? {}) as Record<string, unknown>;
  const newUsers = (ObjectReader.object(content, 'users') ?? {}) as Record<string, unknown>;

  const prevDefault = ObjectReader.number(prev, 'users_default');
  const newDefault = ObjectReader.number(content, 'users_default');

  const memberChanges: ReactNode[] = [];

  new Set([...Object.keys(prevUsers), ...Object.keys(newUsers)]).forEach((userId) => {
    if (prevUsers[userId] === newUsers[userId]) return;

    const from = typeof prevUsers[userId] === 'number' ? prevUsers[userId] : undefined;
    const to = typeof newUsers[userId] === 'number' ? newUsers[userId] : undefined;

    memberChanges.push(
      <Text size="T200" key={userId}>
        {getTarget(userId)}: {getLevelName(from ?? prevDefault ?? 0)}{' '}
        {t('features:common-settings.activity.to')}{' '}
        {getLevelName(to ?? newDefault ?? 0)}
      </Text>
    );
  });

  const hasChanges =
    actionChanges.length > 0 || eventChanges.length > 0 || memberChanges.length > 0;

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Secondary"
      iconSrc={Icons.Lock}
      text={t('features:common-settings.activity.changed_the_room_permissions')}
    >
      <CutoutCard variant="SurfaceVariant" style={{ padding: config.space.S200 }}>
        <Box direction="Column" gap="300">
          {!hasChanges ? (
            <Text size="T200">
              {t('features:common-settings.activity.no_permission_changes_detected')}
            </Text>
          ) : (
            <>
              {actionChanges.length > 0 && (
                <Box direction="Column" gap="100">
                  <Text size="L400">{t('features:common-settings.activity.actions')}</Text>
                  {actionChanges}
                </Box>
              )}

              {eventChanges.length > 0 && (
                <Box direction="Column" gap="100">
                  <Text size="L400">{t('features:common-settings.activity.events')}</Text>
                  {eventChanges}
                </Box>
              )}

              {memberChanges.length > 0 && (
                <Box direction="Column" gap="100">
                  <Text size="L400">{t('features:common-settings.activity.members')}</Text>
                  {memberChanges}
                </Box>
              )}
            </>
          )}
        </Box>
      </CutoutCard>
    </ActivityMessage>
  );
}

export function ReactionEvent({ event, getUsernameColor }: EventProps) {
  const { t } = useTranslation();
  const reaction = rRelatesTo.key(rContent.relatesTo(event.content));

  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Primary"
      iconSrc={Icons.Smile}
      text={t('features:common-settings.activity.reacted_with', { reaction })}
    />
  );
}

export function UnknownEvent({ event, getUsernameColor }: EventProps) {
  return (
    <ActivityMessage
      event={event}
      getUsernameColor={getUsernameColor}
      variant="Primary"
      iconSrc={Icons.Code}
      text={
        <Trans
          i18nKey="features:common-settings.activity.sent_event"
          components={{ event: <code className={Code}>{event.type}</code> }}
        />
      }
    />
  );
}
