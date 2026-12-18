import React from 'react';
import {
  Box,
  Card,
  Text,
  Input
} from '@nimbus-ds/components';
import { ISliderDesingVrein, ITypographyStyleVrein } from '../../slider.types';
import { HelpTooltip } from '@/components';
import { Tabs } from '@nimbus-ds/components';

interface TypographyControlProps {
  description: string;
  settings: ITypographyStyleVrein;
  onChange: (newSettings: ITypographyStyleVrein) => void;
}

// Sub-componente para cada secci�n (T�tulos o Textos)
const TypographyControl: React.FC<TypographyControlProps> = ({
  description,
  settings,
  onChange,
}) => {
  return (
    <Card>
      <Card.Header>
        {/*<Title as="h5">{label}</Title>*/}
        <Text fontSize="caption" color="neutral-textLow">
          {description}
        </Text>
      </Card.Header>
      <Card.Body>
        <Box display="flex" flexDirection="column" gap="4">
          {/* Tamaño de letra */}
          <Box display="flex" alignItems="center" gap="4">
            <Box width="30%">
              <HelpTooltip content="Tamaño del texto en píxeles. Recomendado: 18-28px para títulos, 14-16px para nombres de producto.">
                <Text fontWeight="bold">Tamaño (px)</Text>
              </HelpTooltip>
            </Box>
          </Box>
          <Box flex="1" display="flex" alignItems="center" gap="2">
            {/* Input tipo range nativo (HTML) porque Nimbus no tiene slider num�rico */}
            <input
              type="range"
              min="10"
              max="60"
              style={{ flex: 1, cursor: 'pointer' }}
              value={settings.fontSize}
              onChange={(e) =>
                onChange({ ...settings, fontSize: Number(e.target.value) })
              }
            />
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

          {/* Grosor de letra */}
          <Box display="flex" alignItems="center" gap="4">
            <Box width="30%">
              <HelpTooltip content="Grosor de la fuente. 400 es normal, 700 es negrita.">
                <Text fontWeight="bold">Peso (font-weight)</Text>
              </HelpTooltip>
            </Box>
            <Box flex="1" display="flex" alignItems="center" gap="2">
              {/* Input tipo range nativo (HTML) porque Nimbus no tiene slider num�rico */}
              <input
                type="range"
                min="100"
                max="900"
                step="100"
                style={{ flex: 1, cursor: 'pointer' }}
                value={settings.fontWeight}
                onChange={(e) =>
                  onChange({ ...settings, fontWeight: Number(e.target.value) })
                }
              />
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

      </Card.Body>
    </Card >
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
    <Box
      borderColor="neutral-interactive"
      borderStyle="dashed"
      borderWidth="1"
      padding="4"
      display="flex"
      flexDirection="column"
      gap="5"
    >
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