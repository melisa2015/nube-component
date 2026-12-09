import React, { useCallback, useEffect, useState } from 'react';
import { useFetch } from '@/hooks';
import {
  BannerPosition,
  IBannerStrategySettings,
  IBannerStrategiesResponse,
  StrategyType,
} from '../slider.types';

interface BannerDataProviderProps {
  children: (props: {
    strategies: IBannerStrategiesResponse | null;
    isLoadingStrategies: boolean;
    fetchStrategies: () => Promise<void>;
    onSaveStrategy: (
      strategyType: StrategyType,
      hash: string,
      enabled: boolean,
      banners: BannerPosition[]
    ) => Promise<void>;
  }) => React.ReactNode;
}

const BannerDataProvider: React.FC<BannerDataProviderProps> = ({
  children,
}) => {
  const { request } = useFetch();
  const [strategies, setStrategies] =
    useState<IBannerStrategiesResponse | null>(null);
  const [isLoadingStrategies, setIsLoadingStrategies] =
    useState<boolean>(false);

  const onSaveStrategy = async (
    strategyType: StrategyType,
    hash: string,
    enabled: boolean,
    banners: BannerPosition[]
  ) => {
    try {
      setIsLoadingStrategies(true);
      await request({
        url: `/banner/strategies/${strategyType}`,
        method: 'POST',
        data: {
          hash,
          enabled,
          banners,
        },
      });

      await fetchStrategies();
    } catch (error) {
      console.error(`Error saving ${strategyType} strategy:`, error);
      throw error;
    } finally {
      setIsLoadingStrategies(false);
    }
  };

  const fetchStrategies = useCallback(async () => {
    try {
      setIsLoadingStrategies(true);

      const response = await request<IBannerStrategiesResponse>({
        url: '/banner/strategies',
        method: 'GET',
      });

      const normalizedStrategies: IBannerStrategiesResponse = {
        ...response.content,
        strategies: {},
      };

      const strategyTypes: StrategyType[] = [
        'home',
        'product',
        'category',
        'search',
      ];

      const content = response.content as unknown as Record<
        string,
        IBannerStrategySettings | null
      >;

      for (const key of strategyTypes) {
        const strategy = content[key];

        if (strategy) {
          normalizedStrategies.strategies[key] = {
            ...strategy,
            banners: strategy.banners
              ? Array.isArray(strategy.banners)
                ? strategy.banners
                : [strategy.banners]
              : [],
          };
        }
      }

      setStrategies(normalizedStrategies);
    } catch (error) {
      console.error('Error fetching banner strategies:', error);
    } finally {
      setIsLoadingStrategies(false);
    }
  }, [request]);

  useEffect(() => {
    fetchStrategies();
  }, [fetchStrategies]);

  return children({
    strategies,
    isLoadingStrategies,
    fetchStrategies,
    onSaveStrategy
  });
};

export default BannerDataProvider;