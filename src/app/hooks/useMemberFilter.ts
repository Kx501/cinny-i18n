/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { GetRoomMemberMembershipCallback } from './useRoomMembers';
import { JoinRoomMemberObject } from '../../client/storage/collections';

export const getMembershipFilter = (getMembership: GetRoomMemberMembershipCallback) => ({
  filterJoined: (m: JoinRoomMemberObject) => getMembership(m.userId) === 'join',
  filterInvited: (m: JoinRoomMemberObject) => getMembership(m.userId) === 'invite',
  filterLeaved: (m: JoinRoomMemberObject) =>
    getMembership(m.userId) === 'leave' && m.event.state_key === m.event.sender,
  filterKicked: (m: JoinRoomMemberObject) =>
    getMembership(m.userId) === 'leave' && m.event.state_key !== m.event.sender,
  filterBanned: (m: JoinRoomMemberObject) => getMembership(m.userId) === 'ban',
});

export type MembershipFilterFn = (m: JoinRoomMemberObject) => boolean;

export type MembershipFilterItem = {
  name: string;
  filterFn: MembershipFilterFn;
};

export const useMembershipFilterMenu = (
  getMembership: GetRoomMemberMembershipCallback
): MembershipFilterItem[] => {
  const { t } = useTranslation();
  const filterFn = useMemo(() => getMembershipFilter(getMembership), [getMembership]);

  return useMemo(
    () => [
      {
        name: t('hooks:joined'),
        filterFn: filterFn.filterJoined,
      },
      {
        name: t('hooks:invited'),
        filterFn: filterFn.filterInvited,
      },
      {
        name: t('hooks:left'),
        filterFn: filterFn.filterLeaved,
      },
      {
        name: t('hooks:kicked'),
        filterFn: filterFn.filterKicked,
      },
      {
        name: t('hooks:banned'),
        filterFn: filterFn.filterBanned,
      },
    ],
    [filterFn, t]
  );
};

export const useMembershipFilter = (
  index: number,
  membershipFilter: MembershipFilterItem[]
): MembershipFilterItem => {
  const filter = membershipFilter[index] ?? membershipFilter[0];
  return filter;
};
