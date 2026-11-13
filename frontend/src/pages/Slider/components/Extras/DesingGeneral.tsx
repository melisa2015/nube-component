import React from 'react';
import { Box, Button, Tabs } from '@nimbus-ds/components';
import SettingsTags from './SettingsTags';
import { SettingsTypografy } from './SettingsTypografy';
import SettingsCarousel from './SettingsCarousel';
import { ISliderDesingVrein, ITagVrein } from '../../slider.types';

interface DesingGeneralProps {
  config: ISliderDesingVrein;

  updateCucarda: (
    id: string,
    patch: Partial<ITagVrein>
  ) => void;

  updateCarrusel: (
    patch: Partial<ISliderDesingVrein['carousel']>
  ) => void;

  updateCard: (
    patch: Partial<ISliderDesingVrein['card']>
  ) => void;

  updateTypography: (
    patch: Partial<ISliderDesingVrein['typography']>
  ) => void;

  onSaveDesign: () => Promise<void>;
}

const DesingGeneral: React.FC<DesingGeneralProps> = ({
  config,
  updateCucarda,
  updateCarrusel,
  updateCard,
  updateTypography,
  onSaveDesign,
}) => {

  return (
    <Box
      mt="4"
      display="flex"
      flexDirection="column"
      gap="6"
    >
      <Tabs preSelectedTab={0}>
        <Tabs.Item label="Colores de tu marca">
          <SettingsTags
            cucardas={config.tags}
            updateCucarda={updateCucarda}
          />
        </Tabs.Item>
        <Tabs.Item label="Tipo de letra">
          <SettingsTypografy
            typography={config.typography}
            updateTypography={updateTypography}
          />
        </Tabs.Item>
        <Tabs.Item label="Detalles carruseles">
          <SettingsCarousel
            carrusel={config.carousel}
            updateCarrusel={updateCarrusel}
            card={config.card}
            updateCard={updateCard}
          />
        </Tabs.Item>
      </Tabs>
      <Button
        appearance="primary"
        onClick={onSaveDesign}
      >
        Guardar configuración
      </Button>
    </Box>
  );
};

export default DesingGeneral;