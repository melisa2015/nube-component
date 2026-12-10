import React, { useCallback, useEffect, useState } from 'react';
import { useFetch } from '@/hooks';
import { idCarouselOptions } from '../utils/strategysconfig';
import {
  SliderPosition,
  ISliderStrategiesResponse,
  SliderDataProviderChildrenProps,
  SliderStrategyType,
  ISaveDesignPayloadVrein,
  ISliderDesignConfigResponse
} from '../slider.types';

interface SliderDataProviderProps {
  children: (props: SliderDataProviderChildrenProps) => React.ReactNode;
}

const SliderDataProvider: React.FC<SliderDataProviderProps> = ({
  children,
}) => {
  const { request } = useFetch();

  const [strategies, setStrategies] = useState<ISliderStrategiesResponse | null>(null);
  const [isLoadingStrategies, setIsLoadingStrategies] = useState<boolean>(false);

  const [design, setDesign] = useState<ISliderDesignConfigResponse | null>(null);
  const [isLoadingDesign, setIsLoadingDesign] = useState<boolean>(false);

  const fetchStrategies = useCallback(async () => {
    try {
      setIsLoadingStrategies(true);
      const response = await request<ISliderStrategiesResponse>({
        url: '/slider/strategies',
        method: 'GET',
      });

      const resolveSliderId = (value: string, options: { label: string; value: string }[]) => {
        const option = options.find((o) => o.value === value);
        return option ? option.label : value;
      };

      const getOptions = (strategyKey: string) => {
        if (strategyKey === 'no_search') return idCarouselOptions.nosearch;
        return idCarouselOptions[strategyKey as keyof typeof idCarouselOptions];
      };

      const normalizedStrategies: ISliderStrategiesResponse = {
        ...response.content,
        strategies: {}
      };

      for (const key of Object.keys(response.content?.strategies || {}) as (keyof ISliderStrategiesResponse['strategies'])[]) {
        const strategy = response.content!.strategies[key];

        if (strategy) {
          const options = getOptions(key);
          normalizedStrategies.strategies[key] = {
            ...strategy,
            sliders: strategy.sliders
              ? Array.isArray(strategy.sliders)
                ? strategy.sliders.map((s) => ({
                    ...s,
                    slider_id: s.slider_number ? resolveSliderId(s.slider_number, options) : s.slider_id,
                  }))
                : [{
                    ...strategy.sliders,
                    slider_id: strategy.sliders.slider_number ? resolveSliderId(strategy.sliders.slider_number, options) : strategy.sliders.slider_id,
                  }]
              : [],
          };
        }
      }

      setStrategies(normalizedStrategies);

    } catch (error: unknown) {
      console.error('Error fetching slider strategies:', error);
    } finally {
      setIsLoadingStrategies(false);
    }
  }, [request]);

  const fetchDesign = useCallback(async () => {
    try {
      setIsLoadingDesign(true);
      const response = await request<ISliderDesignConfigResponse>({
        url: '/setting/diseno',
        method: 'GET',
      });

      setDesign(response.content);

    } catch (error: unknown) {
      console.error('Error fetching slider design config:', error);
    } finally {
      setIsLoadingDesign(false);
    }
  }, [request]);

  useEffect(() => {
    fetchStrategies();
    fetchDesign();
  }, [fetchStrategies, fetchDesign]);

  const onSaveStrategy = async (
    strategyType: SliderStrategyType,
    hash: string,
    enabled: boolean,
    sliders: SliderPosition[]
  ) => {
    try {
      setIsLoadingStrategies(true);
      await request({
        url: `/slider/strategies/${strategyType}`,
        method: 'POST',
        data: { hash, enabled, sliders },
      });
      // Refresh strategies after saving
      await fetchStrategies();
    } catch (error) {
      console.error(`Error saving ${strategyType} strategy:`, error);
      throw error;
    } finally {
      setIsLoadingStrategies(false);
    }
  };

  const onSaveDesign = async (
    data: ISaveDesignPayloadVrein
  ) => {
    try {
      await request({
        url: '/setting/diseno',
        method: 'POST',
        data,
      });
    } catch (error) {
      console.error('Error saving design config:', error);
      throw error;
    }
  };

  return children({
    strategies,
    design,
    onSaveStrategy,
    onSaveDesign,
    isLoadingStrategies,
    isLoadingDesign,
  });
};

export default SliderDataProvider;
