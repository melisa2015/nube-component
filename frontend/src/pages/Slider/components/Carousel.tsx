import React, { useState, useEffect } from 'react';
import '@nimbus-ds/styles/dist/index.css';
import { Alert, Box, Card, Tabs, Text, Title } from '@nimbus-ds/components';
import SliderDataProvider from '../dataprovider/SliderDataProvider';
import StrategyCarouselForm from '../components/Extras/StrategyCarouselForm';
import DesingGeneral from '../components/Extras/DesingGeneral';
import { ISliderDesingVrein, ITagVrein } from '../slider.types';
import { SliderDataProviderChildrenProps } from '../slider.types';
import { DEFAULT_SLIDER_CONFIG, STRATEGY_TABS } from '../utils/multistrategyconfig';

interface CarouselSectionProps {
  globalHash: string;
}

type CarouselContentProps = CarouselSectionProps & SliderDataProviderChildrenProps;

const CarouselContent: React.FC<CarouselContentProps> = ({
  globalHash,
  strategies,
  design,
  isLoadingStrategies,
  onSaveStrategy,
  onSaveDesign,
}) => {
  const [config, setConfig] = useState<ISliderDesingVrein>(
    DEFAULT_SLIDER_CONFIG,
  );

  useEffect(() => {
    if (design?.settings) {
      setConfig({
        tags: design.settings.tags ?? DEFAULT_SLIDER_CONFIG.tags,
        carousel: {
          ...DEFAULT_SLIDER_CONFIG.carousel,
          ...design.settings.carousel,
          colors: {
            ...DEFAULT_SLIDER_CONFIG.carousel.colors,
            ...design.settings.carousel?.colors,
          },
          gap: {
            ...DEFAULT_SLIDER_CONFIG.carousel.gap,
            ...design.settings.carousel?.gap,
            desktop: {
              ...DEFAULT_SLIDER_CONFIG.carousel.gap.desktop,
              ...design.settings.carousel?.gap?.desktop,
            },
            mobile: {
              ...DEFAULT_SLIDER_CONFIG.carousel.gap.mobile,
              ...design.settings.carousel?.gap?.mobile,
            },
          },
          items: {
            ...DEFAULT_SLIDER_CONFIG.carousel.items,
            ...design.settings.carousel?.items,
          },
          titleGap: {
            ...DEFAULT_SLIDER_CONFIG.carousel.titleGap,
            ...design.settings.carousel?.titleGap,
            desktop: {
              ...DEFAULT_SLIDER_CONFIG.carousel.titleGap.desktop,
              ...design.settings.carousel?.titleGap?.desktop,
            },
            mobile: {
              ...DEFAULT_SLIDER_CONFIG.carousel.titleGap.mobile,
              ...design.settings.carousel?.titleGap?.mobile,
            },
          },
          sideGap: {
            ...DEFAULT_SLIDER_CONFIG.carousel.sideGap,
            ...design.settings.carousel?.sideGap,
            desktop: {
              ...DEFAULT_SLIDER_CONFIG.carousel.sideGap.desktop,
              ...design.settings.carousel?.sideGap?.desktop,
            },
            mobile: {
              ...DEFAULT_SLIDER_CONFIG.carousel.sideGap.mobile,
              ...design.settings.carousel?.sideGap?.mobile,
            },
          },
          cardGap: {
            ...DEFAULT_SLIDER_CONFIG.carousel.cardGap,
            ...design.settings.carousel?.cardGap,
            desktop: {
              ...DEFAULT_SLIDER_CONFIG.carousel.cardGap.desktop,
              ...design.settings.carousel?.cardGap?.desktop,
            },
            mobile: {
              ...DEFAULT_SLIDER_CONFIG.carousel.cardGap.mobile,
              ...design.settings.carousel?.cardGap?.mobile,
            },
          },
        },
        card: {
          ...DEFAULT_SLIDER_CONFIG.card,
          ...design.settings.card,
          order:
            design.settings.card?.order ?? DEFAULT_SLIDER_CONFIG.card.order,
        },
        typography: {
          ...DEFAULT_SLIDER_CONFIG.typography,
          ...design.settings.typography,
          titles: {
            ...DEFAULT_SLIDER_CONFIG.typography.titles,
            ...design.settings.typography?.titles,
          },
          texts: {
            ...DEFAULT_SLIDER_CONFIG.typography.texts,
            ...design.settings.typography?.texts,
          },
        },
      });
    }
  }, [design?.settings]);

  const updateCucarda = (id: string, patch: Partial<ITagVrein>) => {
    setConfig((prev) => {
      if (patch.position) {
        const ocupada = prev.tags.some(
          (c) => c.id !== id && c.position === patch.position,
        );

        if (ocupada) {
          return prev;
        }
      }

      let newCardOrder = prev.card.order;

      if (id === 'discount' && patch.displaytype) {
        if (patch.displaytype === 'infocard') {
          if (!newCardOrder.includes('porcentage')) {
            newCardOrder = [...newCardOrder, 'porcentage'];
          }
        }

        if (patch.displaytype === 'tag') {
          newCardOrder = newCardOrder.filter(
            (item) => item !== 'porcentage'
          );
        }
      }

      return {
        ...prev,
        tags: prev.tags.map((c) =>
          c.id === id ? { ...c, ...patch } : c
        ),
        card: {
          ...prev.card,
          order: newCardOrder,
        },
      };
    });
  };

  const updateCarrusel = (
    patch: Partial<ISliderDesingVrein['carousel']>
  ) => {
    setConfig((prev) => ({
      ...prev,
      carousel: {
        ...prev.carousel,
        ...patch,
      },
    }));
  };

  const updateCard = (
    patch: Partial<ISliderDesingVrein['card']>
  ) => {
    setConfig((prev) => ({
      ...prev,
      card: {
        ...prev.card,
        ...patch,
      },
    }));
  };

  const updateTypography = (
    patch: Partial<ISliderDesingVrein['typography']>
  ) => {
    setConfig((prev) => ({
      ...prev,
      typography: {
        ...prev.typography,
        ...patch,
      },
    }));
  };

  const handleSaveDesign = async () => {
    await onSaveDesign({
      hash: globalHash,
      settings: config,
    });
  };

  return (
    <Tabs preSelectedTab={0}>
      <Tabs.Item label="Estrategias">
        {!globalHash.trim() ? (
          <Box mt="4">
            <Alert appearance="danger" title="Error">
              Por favor ingresa un hash
            </Alert>
          </Box>
        ) : (
          <Box mt="4">
            <Card>
              <Card.Body>
                <Box display="flex" flexDirection="column" gap="2">
                  <Title as="h3">
                    Configuración de Recomendaciones
                  </Title>

                  <Text color="neutral-textLow">
                    Configura las recomendaciones para cada tipo de página.
                  </Text>

                  <Alert
                    appearance="primary"
                    title="Guía Configuración"
                  >
                    <Text color="primary-textLow">
                      Configurar las recomendaciones para cada tipo
                      de página:
                    </Text>

                    <Text color="primary-textLow">
                      Los slots o posiciones, son los lugares disponibles para
                      carruseles.
                    </Text>
                  </Alert>
                </Box>
              </Card.Body>
            </Card>
            <Tabs preSelectedTab={0}>
              {STRATEGY_TABS.map((tab) => (
                <Tabs.Item
                  key={tab.type}
                  label={tab.label}
                >
                  <StrategyCarouselForm
                    strategyType={tab.type}
                    config={strategies?.strategies?.[tab.type]}
                    noSearchConfig={strategies?.strategies?.no_search}
                    description={tab.description}
                    isLoading={isLoadingStrategies}
                    onSave={onSaveStrategy}
                    globalHash={globalHash}
                  />
                </Tabs.Item>
              ))}
            </Tabs>
          </Box>
        )}
      </Tabs.Item>
      <Tabs.Item label="Diseño generales">
        <DesingGeneral
          config={config}
          updateCucarda={updateCucarda}
          updateCarrusel={updateCarrusel}
          updateCard={updateCard}
          updateTypography={updateTypography}
          onSaveDesign={handleSaveDesign}
        />
      </Tabs.Item>
    </Tabs>
  );
};

const CarouselSection: React.FC<CarouselSectionProps> = ({
  globalHash,
}) => {
  return (
    <SliderDataProvider>
      {(props) => (
        <CarouselContent globalHash={globalHash} {...props} />
      )}
    </SliderDataProvider>
  );
};

export default CarouselSection;