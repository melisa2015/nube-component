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
  ISizeVrein,
} from '../../slider.types';
import CardElementsOrder from './CardElementsOrder';
import { HelpTooltip } from '@/components';

interface Props {
  carrusel: ICarouselSettingsVrein;
  updateCarrusel: (patch: Partial<ICarouselSettingsVrein>) => void;
  card: ICardSettingsVrein;
  updateCard: (patch: Partial<ICardSettingsVrein>) => void;
}

interface FieldLabelProps {
  label: string;
  tooltip?: string;
}

const FieldLabel: React.FC<FieldLabelProps> = ({ label, tooltip }) => {
  const labelContent = (
    <Text color="neutral-textLow" className="labeldiseno">
      {label}
    </Text>
  );

  if (!tooltip) {
    return labelContent;
  }

  return <HelpTooltip content={tooltip}>{labelContent}</HelpTooltip>;
};

interface MeasurementFieldProps {
  label: string;
  tooltip?: string;
  value: number;
  unit: SizeUnitVrein;
  min: number;
  max: number;
  selectId: string;
  selectName: string;
  onValueChange: (value: number) => void;
  onUnitChange: (unit: SizeUnitVrein) => void;
}

const MeasurementField: React.FC<MeasurementFieldProps> = ({
  label,
  tooltip,
  value,
  unit,
  min,
  max,
  selectId,
  selectName,
  onValueChange,
  onUnitChange,
}) => (
  <Box display="flex" flexDirection="column" gap="2">
    <FieldLabel label={label} tooltip={tooltip} />
    <Box display="flex" alignItems="center" gap="2" width="70%">
      <Box flex="1">
        <Input
          type="number"
          min={min}
          max={max}
          step={1}
          value={String(value)}
          onChange={(e) => onValueChange(Number(e.target.value))}
        />
      </Box>
      <Select
        id={selectId}
        name={selectName}
        value={unit}
        onChange={(e) => onUnitChange(e.target.value as SizeUnitVrein)}
      >
        <Select.Option label="px" value="px" />
        <Select.Option label="em" value="em" />
      </Select>
    </Box>
  </Box>
);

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

  const updateCardGap = (
    device: 'desktop' | 'mobile',
    field: 'top' | 'bottom' | 'between',
    patch: Partial<ISizeVrein>,
  ) => {
    updateCarrusel({
      cardGap: {
        ...carrusel.cardGap,
        [device]: {
          ...carrusel.cardGap[device],
          [field]: {
            ...carrusel.cardGap[device][field],
            ...patch,
          },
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
        <Tabs.Item label="Espacios y margenes">
          <Box display="flex" flexDirection="column" gap="4">
            <Box
              display="grid"
              gridTemplateColumns={{
                xs: '1fr',
                md: 'repeat(2, minmax(0, 1fr))',
              }}
              gap="4"
            >
              <MeasurementField
                label="Espacios entre cards o items en computadoras"
                tooltip="Distancia entre cada producto del carrusel cuando se ve en pantallas de escritorio."
                value={carrusel.gap.desktop.value}
                unit={carrusel.gap.desktop.unit}
                min={3}
                max={10}
                selectId="unidproductos-desktop"
                selectName="unidproductos-desktop"
                onValueChange={(value) => updateGap('desktop', { value })}
                onUnitChange={(unit) => updateGap('desktop', { unit })}
              />
              <MeasurementField
                label="Espacios entre cards o items en celulares"
                tooltip="Distancia entre cada producto del carrusel cuando se ve en celulares."
                value={carrusel.gap.mobile.value}
                unit={carrusel.gap.mobile.unit}
                min={3}
                max={10}
                selectId="unidproductos-mobile"
                selectName="unidproductos-mobile"
                onValueChange={(value) => updateGap('mobile', { value })}
                onUnitChange={(unit) => updateGap('mobile', { unit })}
              />
              <MeasurementField
                label="Espacio entre título y carrusel en computadoras"
                tooltip="Distancia entre el título del carrusel y el carrusel cuando se ve en pantallas de escritorio."
                value={carrusel.titleGap.desktop.value}
                unit={carrusel.titleGap.desktop.unit}
                min={0}
                max={50}
                selectId="unidtitulocarrusel-desktop"
                selectName="unidtitulocarrusel-desktop"
                onValueChange={(value) => updateTitleGap('desktop', { value })}
                onUnitChange={(unit) => updateTitleGap('desktop', { unit })}
              />
              <MeasurementField
                label="Espacio entre título y carrusel en celulares"
                tooltip="Distancia entre el título del carrusel y el carrusel cuando se ve en celulares."
                value={carrusel.titleGap.mobile.value}
                unit={carrusel.titleGap.mobile.unit}
                min={0}
                max={50}
                selectId="unidtitulocarrusel-mobile"
                selectName="unidtitulocarrusel-mobile"
                onValueChange={(value) => updateTitleGap('mobile', { value })}
                onUnitChange={(unit) => updateTitleGap('mobile', { unit })}
              />
              <MeasurementField
                label="Espacios laterales del carrusel en computadoras"
                tooltip="Distancia entre los bordes laterales del carrusel y el borde de la pantalla cuando se ve en pantallas de escritorio."
                value={carrusel.sideGap.desktop.value}
                unit={carrusel.sideGap.desktop.unit}
                min={0}
                max={50}
                selectId="unidlateralesdesk-desktop"
                selectName="unidlateralesdesk-desktop"
                onValueChange={(value) => updateSideGap('desktop', { value })}
                onUnitChange={(unit) => updateSideGap('desktop', { unit })}
              />
              <MeasurementField
                label="Espacios laterales del carrusel en celulares"
                tooltip="Distancia entre los bordes laterales del carrusel y el borde de la pantalla cuando se ve en celulares."
                value={carrusel.sideGap.mobile.value}
                unit={carrusel.sideGap.mobile.unit}
                min={0}
                max={50}
                selectId="unidlateralesdesk-mobile"
                selectName="unidlateralesdesk-mobile"
                onValueChange={(value) => updateSideGap('mobile', { value })}
                onUnitChange={(unit) => updateSideGap('mobile', { unit })}
              />
            </Box>

            <Box
              display="grid"
              gridTemplateColumns={{
                xs: '1fr',
                md: 'repeat(2, minmax(0, 1fr))',
              }}
              gap="4"
            >
              <Box display="flex" flexDirection="column" gap="2">
                <FieldLabel
                  label="Espacios en cada card/tarjeta en computadoras"
                  tooltip="Espacio interno de cada tarjeta del carrusel cuando se ve en pantallas de escritorio."
                />
                <MeasurementField
                  label="Padding superior"
                  value={carrusel.cardGap.desktop.top.value}
                  unit={carrusel.cardGap.desktop.top.unit}
                  min={0}
                  max={50}
                  selectId="unidcardgap-top-desktop"
                  selectName="unidcardgap-top-desktop"
                  onValueChange={(value) =>
                    updateCardGap('desktop', 'top', { value })
                  }
                  onUnitChange={(unit) =>
                    updateCardGap('desktop', 'top', { unit })
                  }
                />
                <MeasurementField
                  label="Padding inferior"
                  value={carrusel.cardGap.desktop.bottom.value}
                  unit={carrusel.cardGap.desktop.bottom.unit}
                  min={0}
                  max={50}
                  selectId="unidcardgap-bottom-desktop"
                  selectName="unidcardgap-bottom-desktop"
                  onValueChange={(value) =>
                    updateCardGap('desktop', 'bottom', { value })
                  }
                  onUnitChange={(unit) =>
                    updateCardGap('desktop', 'bottom', { unit })
                  }
                />
                <MeasurementField
                  label="Gap o espacio entre elementos dentro de card"
                  value={carrusel.cardGap.desktop.between.value}
                  unit={carrusel.cardGap.desktop.between.unit}
                  min={0}
                  max={50}
                  selectId="unidcardgap-between-desktop"
                  selectName="unidcardgap-between-desktop"
                  onValueChange={(value) =>
                    updateCardGap('desktop', 'between', { value })
                  }
                  onUnitChange={(unit) =>
                    updateCardGap('desktop', 'between', { unit })
                  }
                />
              </Box>

              <Box display="flex" flexDirection="column" gap="2">
                <FieldLabel
                  label="Espacios en cada card/tarjeta en celulares"
                  tooltip="Espacio interno de cada tarjeta del carrusel cuando se ve en celulares."
                />
                <MeasurementField
                  label="Padding superior"
                  value={carrusel.cardGap.mobile.top.value}
                  unit={carrusel.cardGap.mobile.top.unit}
                  min={0}
                  max={50}
                  selectId="unidcardgap-top-mobile"
                  selectName="unidcardgap-top-mobile"
                  onValueChange={(value) =>
                    updateCardGap('mobile', 'top', { value })
                  }
                  onUnitChange={(unit) =>
                    updateCardGap('mobile', 'top', { unit })
                  }
                />
                <MeasurementField
                  label="Padding inferior"
                  value={carrusel.cardGap.mobile.bottom.value}
                  unit={carrusel.cardGap.mobile.bottom.unit}
                  min={0}
                  max={50}
                  selectId="unidcardgap-bottom-mobile"
                  selectName="unidcardgap-bottom-mobile"
                  onValueChange={(value) =>
                    updateCardGap('mobile', 'bottom', { value })
                  }
                  onUnitChange={(unit) =>
                    updateCardGap('mobile', 'bottom', { unit })
                  }
                />
                <MeasurementField
                  label="Gap o espacio entre elementos dentro de card"
                  value={carrusel.cardGap.mobile.between.value}
                  unit={carrusel.cardGap.mobile.between.unit}
                  min={0}
                  max={50}
                  selectId="unidcardgap-between-mobile"
                  selectName="unidcardgap-between-mobile"
                  onValueChange={(value) =>
                    updateCardGap('mobile', 'between', { value })
                  }
                  onUnitChange={(unit) =>
                    updateCardGap('mobile', 'between', { unit })
                  }
                />
              </Box>
            </Box>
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
