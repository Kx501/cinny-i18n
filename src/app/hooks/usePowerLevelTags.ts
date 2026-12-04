import { useTranslation } from 'react-i18next';
/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import { createContext, useContext, useMemo } from 'react';
import { PendingObservableResult } from 'neurone/lib/utils/observable';
import { IPowerLevels } from './usePowerLevels';
import { MemberPowerTag, StateEventType } from '../../types/matrix/room';
import { getJoinRoomStateId, JoinRoomStateObject } from '../../client/storage/collections';
import { useClient } from './useClient';
import { useObservableValuePromise } from './useObservableValue';

export type PowerLevelTags = Record<number, MemberPowerTag>;

const powerSortFn = (a: number, b: number) => b - a;
const sortPowers = (powers: number[]): number[] => powers.sort(powerSortFn);

export const getPowers = (tags: PowerLevelTags): number[] => {
  const powers: number[] = Object.keys(tags)
    .map((p) => {
      const power = parseInt(p, 10);
      if (Number.isNaN(power)) {
        return undefined;
      }
      return power;
    })
    .filter((power) => typeof power === 'number');

  return sortPowers(powers);
};

export const getUsedPowers = (powerLevels: IPowerLevels): Set<number> => {
  const powers: Set<number> = new Set();

  const findAndAddPower = (data: Record<string, unknown>) => {
    Object.keys(data).forEach((key) => {
      const powerOrAny: unknown = data[key];

      if (typeof powerOrAny === 'number') {
        powers.add(powerOrAny);
        return;
      }
      if (powerOrAny && typeof powerOrAny === 'object') {
        findAndAddPower(powerOrAny as Record<string, unknown>);
      }
    });
  };

  findAndAddPower(powerLevels);

  return powers;
};

const getDefaultTags = (t: (key: string) => string): PowerLevelTags => ({
  9001: {
    name: t('hooks:goku'),
    color: '#ff6a00',
  },
  150: {
    name: t('hooks:manager'),
    color: '#ff6a7f',
  },
  101: {
    name: t('hooks:founder'),
    color: '#0000ff',
  },
  100: {
    name: t('hooks:admin'),
    color: '#0088ff',
  },
  50: {
    name: t('hooks:moderator'),
    color: '#1fd81f',
  },
  0: {
    name: t('hooks:member'),
    color: '#91cfdf',
  },
  [-1]: {
    name: t('hooks:muted'),
    color: '#888888',
  },
});

const generateFallbackTag = (powerLevelTags: PowerLevelTags, power: number, t: (key: string) => string): MemberPowerTag => {
  const highToLow = sortPowers(getPowers(powerLevelTags));

  const tagPower = highToLow.find((p) => p < power);
  const tag = typeof tagPower === 'number' ? powerLevelTags[tagPower] : undefined;

  return {
    name: tag ? `${tag.name} ${power}` : `${t('hooks:team')} ${power}`,
  };
};

export function usePowerLevelTagsState(
  roomId: string
): PendingObservableResult<JoinRoomStateObject | undefined> {
  const ct = useClient();

  const eventObservablePromise = useMemo(
    () =>
      ct.storage.joinRoomState.observableRead.get(
        getJoinRoomStateId(roomId, StateEventType.PowerLevelTags, '')
      ),
    [ct, roomId]
  );

  return useObservableValuePromise(eventObservablePromise);
}

const PowerLevelTagsContext = createContext<PowerLevelTags | null>(null);

export const PowerLevelTagsContextProvider = PowerLevelTagsContext.Provider;

export const usePowerLevelTagsContext = (): PowerLevelTags => {
  const tags = useContext(PowerLevelTagsContext);
  if (!tags) throw new Error('PowerLevelTagsContext is not initialized!');
  return tags;
};

export const usePowerLevelTags = (
  powerLevels: IPowerLevels,
  eventObj: JoinRoomStateObject | undefined
): PowerLevelTags => {
  const { t } = useTranslation();
  const powerLevelTags: PowerLevelTags = useMemo(() => {
    const { content } = eventObj?.event ?? {};
    const powerToTags: PowerLevelTags = { ...content };
    const defaultTags = getDefaultTags(t);

    const powers = getUsedPowers(powerLevels);
    Array.from(powers).forEach((power) => {
      if (powerToTags[power]?.name === undefined) {
        powerToTags[power] = defaultTags[power] ?? generateFallbackTag(defaultTags, power, t);
      }
    });

    return powerToTags;
  }, [powerLevels, eventObj, t]);

  return powerLevelTags;
};

export const getPowerLevelTag = (
  powerLevelTags: PowerLevelTags,
  powerLevel: number
): MemberPowerTag => {
  const tag: MemberPowerTag | undefined = powerLevelTags[powerLevel];
  return tag ?? { name: `Team ${powerLevel}` };
};
