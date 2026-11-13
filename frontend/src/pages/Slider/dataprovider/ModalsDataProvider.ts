import React, { useCallback, useEffect, useState } from 'react';
import { useFetch } from '@/hooks';
import { IModalStrategiesResponse } from '../slider.types';

interface ModalsDataProviderProps {
  children: (props: {
    strategies: IModalStrategiesResponse | null;
    isLoadingStrategies: boolean;
    fetchStrategies: () => Promise<void>;
    onSaveStrategy: (
      hash: string,
      enabled: boolean,
    ) => Promise<void>;
  }) => React.ReactNode;
}

const ModalsDataProvider: React.FC<ModalsDataProviderProps> = ({
  children,
}) => {
  const { request } = useFetch();
  const [strategies, setStrategies] =
    useState<IModalStrategiesResponse | null>(null);
  const [isLoadingStrategies, setIsLoadingStrategies] =
    useState<boolean>(false);

  const onSaveStrategy = async (
    hash: string,
    enabled: boolean,
  ) => {
    try {
      setIsLoadingStrategies(true);
      await request({
        url: '/modal/strategies',
        method: 'POST',
        data: {
          hash,
          enabled,
        },
      });

      await fetchStrategies();
    } catch (error) {
      console.error('Error saving modal strategy:', error);
      throw error;
    } finally {
      setIsLoadingStrategies(false);
    }
  };

  const fetchStrategies = useCallback(async () => {
    try {
      setIsLoadingStrategies(true);

      const response = await request<IModalStrategiesResponse>({
        url: '/modal/strategies',
        method: 'GET',
      });

      setStrategies(response.content || null);
    } catch (error) {
      console.error('Error fetching modal strategies:', error);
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
    onSaveStrategy,
  });
};

export default ModalsDataProvider;