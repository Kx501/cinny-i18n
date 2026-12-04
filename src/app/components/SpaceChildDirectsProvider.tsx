/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import { ReactNode } from 'react';
import { RoomToParents } from '../../types/matrix/room';
import { useClient } from '../hooks/useClient';
import { allRoomsAtom } from '../state/room-list/roomList';
import { useChildDirectScopeFactory, useSpaceChildren } from '../state/hooks/roomList';

type SpaceChildDirectsProviderProps = {
  spaceId: string;
  mDirects: Set<string>;
  roomToParents: RoomToParents;
  children: (rooms: string[]) => ReactNode;
};
export function SpaceChildDirectsProvider({
  spaceId,
  roomToParents,
  mDirects,
  children,
}: SpaceChildDirectsProviderProps) {
  const ct = useClient();

  const childDirects = useSpaceChildren(
    allRoomsAtom,
    spaceId,
    useChildDirectScopeFactory(ct, mDirects, roomToParents)
  );

  return children(childDirects);
}
