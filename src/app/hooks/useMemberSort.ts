/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { JoinRoomMemberObject } from '../../client/storage/collections';
import { GetRoomMemberNameCallback } from './useRoomMembers';

export const getMemberSort = (getName: GetRoomMemberNameCallback) => ({
  Ascending: (a: JoinRoomMemberObject, b: JoinRoomMemberObject) =>
    getName(a.userId).toLowerCase() < getName(b.userId).toLowerCase() ? -1 : 1,
  Descending: (a: JoinRoomMemberObject, b: JoinRoomMemberObject) =>
    getName(a.userId).toLowerCase() > getName(b.userId).toLowerCase() ? -1 : 1,
  NewestFirst: (a: JoinRoomMemberObject, b: JoinRoomMemberObject) =>
    b.event.origin_server_ts - a.event.origin_server_ts,
  Oldest: (a: JoinRoomMemberObject, b: JoinRoomMemberObject) =>
    a.event.origin_server_ts - b.event.origin_server_ts,
});

export type MemberSortFn = (a: JoinRoomMemberObject, b: JoinRoomMemberObject) => number;

export type MemberSortItem = {
  name: string;
  sortFn: MemberSortFn;
};

export const useMemberSortMenu = (getName: GetRoomMemberNameCallback): MemberSortItem[] => {
  const { t } = useTranslation();
  const sortFun = useMemo(() => getMemberSort(getName), [getName]);

  return useMemo(
    () => [
      {
        name: t('hooks:a_to_z'),
        sortFn: sortFun.Ascending,
      },
      {
        name: t('hooks:z_to_a'),
        sortFn: sortFun.Descending,
      },
      {
        name: t('hooks:newest'),
        sortFn: sortFun.NewestFirst,
      },
      {
        name: t('hooks:oldest'),
        sortFn: sortFun.Oldest,
      },
    ],
    [sortFun, t]
  );
};

export const useMemberSort = (index: number, memberSort: MemberSortItem[]): MemberSortItem => {
  const item = memberSort[index] ?? memberSort[0];
  return item;
};

export const useMemberPowerSort = (
  creators: Set<string> | undefined,
  getPowerLevel: (userId: string) => number
): MemberSortFn => {
  const sort: MemberSortFn = useCallback(
    (a, b) => {
      if (creators?.has(a.userId) && creators?.has(b.userId)) {
        return 0;
      }
      if (creators?.has(a.userId)) return -1;
      if (creators?.has(b.userId)) return 1;

      return getPowerLevel(b.userId) - getPowerLevel(a.userId);
    },
    [creators, getPowerLevel]
  );

  return sort;
};
