import React from 'react';
import {
  Box,
  Input,
  Select,
  Tabs,
  Text,
} from '@nimbus-ds/components';
import {
  ICarouselSettingsVrein,
  SizeUnitVrein,
  ICardSettingsVrein,
} from '../../slider.types';
import CardElementsOrder from './CardElementsOrder';
import { HelpTooltip } from '@/components';

interface Props {
  carrusel: ICarouselSettingsVrein;
  updateCarrusel: (patch: Partial<ICarouselSettingsVrein>) => void;
  card: ICardSettingsVrein;
  updateCard: (patch: Partial<ICardSettingsVrein>) => void;
}

const SettingsCarousel: React.FC<Props> = ({
  carrusel,
  updateCarrusel,
  card,
  updateCard,
}) => {
  const updateGap = (
    device: 'desktop' | 'mobile',
    patch: Partial<ICarouselSettingsVrein['gap']['desktop']>,
  ) => {
    updateCarrusel({
      gap: {
        ...carrusel.gap,
        [device]: {
          ...carrusel.gap[device],
          ...patch,
        },
      },
    });
  };

  const updateItems = (device: 'desktop' | 'mobile', value: number) => {
    updateCarrusel({
      items: {
        ...carrusel.items,
        [device]: value,
      },
    });
  };

  const updateTitleGap = (
    device: 'desktop' | 'mobile',
    patch: Partial<ICarouselSettingsVrein['titleGap']['desktop']>,
  ) => {
    updateCarrusel({
      titleGap: {
        ...carrusel.titleGap,
        [device]: {
          ...carrusel.titleGap[device],
          ...patch,
        },
      },
    });
  };

  const updateSideGap = (
    device: 'desktop' | 'mobile',
    patch: Partial<ICarouselSettingsVrein['sideGap']['desktop']>,
  ) => {
    updateCarrusel({
      sideGap: {
        ...carrusel.sideGap,
        [device]: {
          ...carrusel.sideGap[device],
          ...patch,
        },
      },
    });
  };

  return (
    <Box
      id="disenocarrusel"
      borderColor="neutral-interactive"
      borderStyle="dashed"
      borderWidth="1"
      padding="4"
      display="flex"
      flexDirection="column"
      gap="5"
    >
      <Text fontSize="caption" color="neutral-textLow">
        Configurá detalles generales de carruseles, y de las cards.
      </Text>

      <Tabs preSelectedTab={0}>
        <Tabs.Item label="Espacios entre cards">
          {/*
          <HelpTooltip content="Cuántos productos se muestran a la vez en el carrusel cuando se ve en pantallas de escritorio.">
            <Text color="neutral-textLow" className="labeldiseno">
              Cantidad de productos por fila de computadoras
            </Text>
          </HelpTooltip>*/}
          <HelpTooltip content="Distancia entre cada producto del carrusel cuando se ve en pantallas de escritorio.">
            <Text color="neutral-textLow" className="labeldiseno">
              Espacios entre cards o items en computadoras
            </Text>
          </HelpTooltip>
          <Box
            display="flex"
            flexDirection="row"
            gap="3"
            paddingBottom="4"
            width="50%"
          >
            <Box flex="1">
              <Input
                type="number"
                min={3}
                max={10}
                step={1}
                value={String(carrusel.gap.desktop.value)}
                onChange={(e) =>
                  updateGap('desktop', {
                    value: Number(e.target.value),
                  })
                }
              />
            </Box>

            <Select
              id="unidproductos-desktop"
              name="unidproductos-desktop"
              value={carrusel.gap.desktop.unit}
              onChange={(e) =>
                updateGap('desktop', {
                  unit: e.target.value as SizeUnitVrein,
                })
              }
            >
              <Select.Option label="px" value="px" />
              <Select.Option label="em" value="em" />
            </Select>
          </Box>
          <HelpTooltip content="Distancia entre cada producto del carrusel cuando se ve en celulares.">
            <Text color="neutral-textLow" className="labeldiseno">
              Espacios entre cards o items en celulares
            </Text>
          </HelpTooltip>
          <Box
            display="flex"
            flexDirection="row"
            gap="3"
            paddingBottom="4"
            width="50%"
          >
            <Box flex="1">
              <Input
                type="number"
                min={3}
                max={10}
                step={1}
                value={String(carrusel.gap.mobile.value)}
                onChange={(e) =>
                  updateGap('mobile', {
                    value: Number(e.target.value),
                  })
                }
              />
            </Box>

            <Select
              id="unidproductos-mobile"
              name="unidproductos-mobile"
              value={carrusel.gap.mobile.unit}
              onChange={(e) =>
                updateGap('mobile', {
                  unit: e.target.value as SizeUnitVrein,
                })
              }
            >
              <Select.Option label="px" value="px" />
              <Select.Option label="em" value="em" />
            </Select>
          </Box>
          <HelpTooltip content="Distancia entre el título del carrusel y el carrusel cuando se ve en pantallas de escritorio.">
            <Text color="neutral-textLow" className="labeldiseno">
              Espacio entre título y carrusel en computadoras
            </Text>
          </HelpTooltip>
          <Box
            display="flex"
            flexDirection="row"
            gap="3"
            paddingBottom="4"
            width="50%"
          >
            <Box flex="1">
              <Input
                type="number"
                min={0}
                max={50}
                step={1}
                value={String(carrusel.titleGap.desktop.value)}
                onChange={(e) =>
                  updateTitleGap('desktop', {
                    value: Number(e.target.value),
                  })
                }
              />
            </Box>

            <Select
              id="unidtitulocarrusel-desktop"
              name="unidtitulocarrusel-desktop"
              value={carrusel.titleGap.desktop.unit}
              onChange={(e) =>
                updateTitleGap('desktop', {
                  unit: e.target.value as SizeUnitVrein,
                })
              }
            >
              <Select.Option label="px" value="px" />
              <Select.Option label="em" value="em" />
            </Select>
          </Box>
          <HelpTooltip content="Distancia entre el título del carrusel y el carrusel cuando se ve en celulares.">
            <Text color="neutral-textLow" className="labeldiseno">
              Espacio entre título y carrusel en celulares
            </Text>
          </HelpTooltip>
          <Box
            display="flex"
            flexDirection="row"
            gap="3"
            paddingBottom="4"
            width="50%"
          >
            <Box flex="1">
              <Input
                type="number"
                min={0}
                max={50}
                step={1}
                value={String(carrusel.titleGap.mobile.value)}
                onChange={(e) =>
                  updateTitleGap('mobile', {
                    value: Number(e.target.value),
                  })
                }
              />
            </Box>

            <Select
              id="unidtitulocarrusel-mobile"
              name="unidtitulocarrusel-mobile"
              value={carrusel.titleGap.mobile.unit}
              onChange={(e) =>
                updateTitleGap('mobile', {
                  unit: e.target.value as SizeUnitVrein,
                })
              }
            >
              <Select.Option label="px" value="px" />
              <Select.Option label="em" value="em" />
            </Select>
          </Box>
          <HelpTooltip content="Distancia entre los bordes laterales del carrusel y el borde de la pantalla cuando se ve en pantallas de escritorio.">
            <Text color="neutral-textLow" className="labeldiseno">
              Espacios laterales del carrusel en computadoras
            </Text>
          </HelpTooltip>
          <Box
            display="flex"
            flexDirection="row"
            gap="3"
            paddingBottom="4"
            width="50%"
          >
            <Box flex="1">
              <Input
                type="number"
                min={0}
                max={50}
                step={1}
                value={String(carrusel.sideGap.desktop.value)}
                onChange={(e) =>
                  updateSideGap('desktop', {
                    value: Number(e.target.value),
                  })
                }
              />
            </Box>

            <Select
              id="unidlateralesdesk-desktop"
              name="unidlateralesdesk-desktop"
              value={carrusel.sideGap.desktop.unit}
              onChange={(e) =>
                updateSideGap('desktop', {
                  unit: e.target.value as SizeUnitVrein,
                })
              }
            >
              <Select.Option label="px" value="px" />
              <Select.Option label="em" value="em" />
            </Select>
          </Box>
          <HelpTooltip content="Distancia entre los bordes laterales del carrusel y el borde de la pantalla cuando se ve en celulares.">
            <Text color="neutral-textLow" className="labeldiseno">
              Espacios laterales del carrusel en celulares
            </Text>
          </HelpTooltip>
          <Box
            display="flex"
            flexDirection="row"
            gap="3"
            paddingBottom="4"
            width="50%"
          >
            <Box flex="1">
              <Input
                type="number"
                min={0}
                max={50}
                step={1}
                value={String(carrusel.sideGap.mobile.value)}
                onChange={(e) =>
                  updateSideGap('mobile', {
                    value: Number(e.target.value),
                  })
                }
              />
            </Box>

            <Select
              id="unidlateralesdesk-mobile"
              name="unidlateralesdesk-mobile"
              value={carrusel.sideGap.mobile.unit}
              onChange={(e) =>
                updateSideGap('mobile', {
                  unit: e.target.value as SizeUnitVrein,
                })
              }
            >
              <Select.Option label="px" value="px" />
              <Select.Option label="em" value="em" />
            </Select>
          </Box>
        </Tabs.Item>
        <Tabs.Item label="Cantidad de productos por carrusel">
          <HelpTooltip content="Cuántos productos se muestran a la vez en el carrusel cuando se ve en computadoras.">
            <Text color="neutral-textLow" className="labeldiseno">
              Cantidad de productos por fila de computadoras
            </Text>
          </HelpTooltip>
          <Select
            id="cantproductos"
            name="cantproductos"
            value={String(carrusel.items.desktop)}
            onChange={(e) => updateItems('desktop', Number(e.target.value))}
          >
            <Select.Option label="4 productos" value="4" />
            <Select.Option label="5 productos" value="5" />
            <Select.Option label="6 productos" value="6" />
          </Select>
          <HelpTooltip content="Cuántos productos se muestran a la vez en el carrusel cuando se ve en celulares.">
            <Text color="neutral-textLow" className="labeldiseno">
              Cantidad de productos por fila de celulares
            </Text>
          </HelpTooltip>
          <Select
            id="cantproductosmob"
            name="cantproductosmob"
            value={String(carrusel.items.mobile)}
            onChange={(e) => updateItems('mobile', Number(e.target.value))}
          >
            <Select.Option label="1 producto" value="1" />
            <Select.Option label="2 productos" value="2" />
            <Select.Option label="3 productos" value="3" />
          </Select>
        </Tabs.Item>
        <Tabs.Item label="Orden información de producto">
          <HelpTooltip content="Arrastrá para definir en qué orden aparecen el nombre, precio y descuento dentro de cada card de producto.">
            <Text color="neutral-textLow" className="labeldiseno">
              Orden de elementos de cada tarjeta/card de producto
            </Text>
          </HelpTooltip>
          <CardElementsOrder
            order={card.order}
            onChange={(order) => updateCard({ order })}
          />
        </Tabs.Item>
      </Tabs>

    </Box>
  );
};

export default SettingsCarousel;
