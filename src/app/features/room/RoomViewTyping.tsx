/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Icon, IconButton, Icons, Text, as } from 'folds';
import classNames from 'classnames';
import { useSetAtom } from 'jotai';
import { roomIdToTypingMembersAtom } from '../../state/typingMembers';
import { TypingIndicator } from '../../components/typing-indicator';
import * as css from './RoomViewTyping.css';
import { useRoomTypingMember } from '../../hooks/useRoomTypingMembers';
import { useRoom } from '../../hooks/useRoom';
import { useRoomMembersAPI } from '../../hooks/useRoomMembers';
import { useClient } from '../../hooks/useClient';

export const RoomViewTyping = as<'div'>(({ className, ...props }, ref) => {
  const { t } = useTranslation();
  const ct = useClient();
  const roomId = useRoom();
  const membersAPI = useRoomMembersAPI();

  const setTypingMembers = useSetAtom(roomIdToTypingMembersAtom);
  const typingMembers = useRoomTypingMember(roomId);

  const typingNames = typingMembers
    .filter((userId) => userId !== ct.session.userId)
    .map((userId) => membersAPI.getName(userId))
    .reverse();

  if (typingNames.length === 0) {
    return null;
  }

  const handleDropAll = () => {
    setTypingMembers(new Map());
  };

  return (
    <div style={{ position: 'relative' }}>
      <Box
        className={classNames(css.RoomViewTyping, className)}
        alignItems="Center"
        gap="400"
        {...props}
        ref={ref}
      >
        <TypingIndicator />
        <Text className={css.TypingText} size="T300" truncate>
          {/* {typingNames.length === 0 && <b>No one is typing...</b>} */}
          {typingNames.length === 1 && (
            <>
              <b>{typingNames[0]}</b>
              <Text as="span" size="Inherit" priority="300">
                {t('features:room.is_typing')}
              </Text>
            </>
          )}
          {typingNames.length === 2 && (
            <>
              <b>{typingNames[0]}</b>
              <Text as="span" size="Inherit" priority="300">
                {` ${t('features:room.and')} `}
              </Text>
              <b>{typingNames[1]}</b>
              <Text as="span" size="Inherit" priority="300">
                {t('features:room.are_typing')}
              </Text>
            </>
          )}
          {typingNames.length === 3 && (
            <>
              <b>{typingNames[0]}</b>
              <Text as="span" size="Inherit" priority="300">
                {', '}
              </Text>
              <b>{typingNames[1]}</b>
              <Text as="span" size="Inherit" priority="300">
                {` ${t('features:room.and')} `}
              </Text>
              <b>{typingNames[2]}</b>
              <Text as="span" size="Inherit" priority="300">
                {t('features:room.are_typing')}
              </Text>
            </>
          )}
          {typingNames.length > 3 && (
            <>
              <b>{typingNames[0]}</b>
              <Text as="span" size="Inherit" priority="300">
                {', '}
              </Text>
              <b>{typingNames[1]}</b>
              <Text as="span" size="Inherit" priority="300">
                {', '}
              </Text>
              <b>{typingNames[2]}</b>
              <Text as="span" size="Inherit" priority="300">
                {` ${t('features:room.and')} `}
              </Text>
              <b>{typingNames.length - 3} {t('features:room.others')}</b>
              <Text as="span" size="Inherit" priority="300">
                {t('features:room.are_typing')}
              </Text>
            </>
          )}
        </Text>
        <IconButton
          title={t('features:room.drop_typing_status')}
          size="300"
          fill="None"
          radii="Pill"
          onClick={handleDropAll}
        >
          <Icon size="50" src={Icons.Cross} />
        </IconButton>
      </Box>
    </div>
  );
});
