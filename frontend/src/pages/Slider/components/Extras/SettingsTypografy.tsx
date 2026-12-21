import React from 'react';
import { Box, Card, Input, Tabs, Text, Title } from '@nimbus-ds/components';
import { ISliderDesingVrein, ITypographyStyleVrein } from '../../slider.types';
import { HelpTooltip } from '@/components';

interface TypographyControlProps {
  description: string;
  settings: ITypographyStyleVrein;
  onChange: (newSettings: ITypographyStyleVrein) => void;
}

const TypographyControl: React.FC<TypographyControlProps> = ({
  description,
  settings,
  onChange,
}) => {
  return (
    <Card>
      <Card.Header>
        <Text fontSize="caption" color="neutral-textLow">
          {description}
        </Text>
      </Card.Header>
      <Card.Body>
        <Box display="flex" flexDirection="column" gap="5">
          <Box display="flex" flexDirection="column" gap="2">
            <HelpTooltip content="Tamaño del texto en píxeles. Recomendado: 18-28px para títulos, 14-16px para nombres de producto.">
              <Title as="h5">Tamaño (px)</Title>
            </HelpTooltip>
            <Box display="flex" alignItems="center" gap="3" width="50%">
              <Box flex="1">
                <input
                  type="range"
                  min="10"
                  max="60"
                  style={{ width: '100%', cursor: 'pointer' }}
                  value={settings.fontSize}
                  onChange={(e) =>
                    onChange({ ...settings, fontSize: Number(e.target.value) })
                  }
                />
              </Box>
              <Box width="80px">
                <Input
                  type="number"
                  value={settings.fontSize.toString()}
                  onChange={(e) =>
                    onChange({ ...settings, fontSize: Number(e.target.value) })
                  }
                />
              </Box>
            </Box>
          </Box>

          <Box display="flex" flexDirection="column" gap="2" width="50%">
            <HelpTooltip content="Grosor de la fuente. 400 es normal, 700 es negrita.">
              <Title as="h5">Peso (font-weight)</Title>
            </HelpTooltip>
            <Box display="flex" alignItems="center" gap="3">
              <Box flex="1">
                <input
                  type="range"
                  min="100"
                  max="900"
                  step="100"
                  style={{ width: '100%', cursor: 'pointer' }}
                  value={settings.fontWeight}
                  onChange={(e) =>
                    onChange({ ...settings, fontWeight: Number(e.target.value) })
                  }
                />
              </Box>
              <Box width="80px">
                <Input
                  type="number"
                  value={settings.fontWeight.toString()}
                  onChange={(e) =>
                    onChange({ ...settings, fontWeight: Number(e.target.value) })
                  }
                />
              </Box>
            </Box>
          </Box>
        </Box>
      </Card.Body>
    </Card>
  );
};

interface SettingsTypografyProps {
  typography: ISliderDesingVrein['typography'];
  updateTypography: (patch: Partial<ISliderDesingVrein['typography']>) => void;
}

export const SettingsTypografy: React.FC<SettingsTypografyProps> = ({
  typography,
  updateTypography,
}) => {
  const safeConfig = {
    titles: typography.titles,
    texts: typography.texts,
    precios: typography.precios,
  };

  return (
    <Box display="flex" flexDirection="column" gap="5">
      <Text fontSize="caption" color="neutral-textLow">
        Configurá tipo, tamaño y estilo de fuente para títulos de carruseles, y nombres de productos.
      </Text>
      <Tabs preSelectedTab={0}>
        <Tabs.Item label="Títulos de Carruseles">
          <TypographyControl
            description="Personaliza cómo se ven los encabezados."
            settings={safeConfig.titles}
            onChange={(newSettings) =>
              updateTypography({ titles: newSettings })
            }
          />
        </Tabs.Item>
        <Tabs.Item label="Nombres de Productos">
          <TypographyControl
            description="Personaliza cómo se ven los nombres."
            settings={safeConfig.texts}
            onChange={(newSettings) =>
              updateTypography({ texts: newSettings })
            }
          />
        </Tabs.Item>
        <Tabs.Item label="Precios">
          <TypographyControl
            description="Personaliza cómo se ven los precios."
            settings={safeConfig.precios}
            onChange={(newSettings) =>
              updateTypography({ precios: newSettings })
            }
          />
        </Tabs.Item>
      </Tabs>
    </Box>
  );
};
