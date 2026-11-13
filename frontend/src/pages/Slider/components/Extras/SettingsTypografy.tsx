import React from 'react';
import {
  Box,
  Card,
  Text,
  Input,
  Toggle,
} from '@nimbus-ds/components';
import { ISliderDesingVrein, ITypographyStyleVrein } from '../../slider.types';
import { HelpTooltip } from '@/components';
import { Tabs } from '@nimbus-ds/components';
import { FontPicker } from '../FontPicker/FontPicker';

interface TypographyControlProps {
  label: string;
  description: string;
  settings: ITypographyStyleVrein;
  onChange: (newSettings: ITypographyStyleVrein) => void;
  showStyleOptions?: boolean;
}

// Sub-componente para cada secci�n (T�tulos o Textos)
const TypographyControl: React.FC<TypographyControlProps> = ({
  label,
  description,
  settings,
  onChange,
  showStyleOptions = false,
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
          {/* Selector de Fuente */}
          <Box display="flex" alignItems="center" gap="4">
            <Box width="30%">
              <HelpTooltip content="Tipografía aplicada a este texto en todos los carruseles de la tienda.">
                <Text fontWeight="bold">Fuente</Text>
              </HelpTooltip>
            </Box>
            <Box flex="1">
              <FontPicker
                value={settings.fontFamily}
                onChange={(font) =>
                  onChange({
                    ...settings,
                    fontFamily: font,
                  })
                }
              />
            </Box>
          </Box>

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

        {/* Toggle de Negrita */}
        {showStyleOptions && (
          <Box display="flex" alignItems="center" gap="4">
            <Box width="30%">
              <HelpTooltip content="Activá para mostrar este texto en negrita.">
                <Text fontWeight="bold">Negrita</Text>
              </HelpTooltip>
            </Box>
            <Box flex="1" display="flex" alignItems="center" gap="2">
              <Toggle
                name={`bold-toggle-${label.replace(/\s+/g, '-').toLowerCase()}`}
                checked={settings.isBold}
                onChange={(e) =>
                  onChange({ ...settings, isBold: e.target.checked })
                }
              />
              <Text color="neutral-textLow">
                {settings.isBold ? 'Activado' : 'Desactivado'}
              </Text>
            </Box>
          </Box>
        )}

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
            label="Títulos de Carruseles"
            description="Personaliza cómo se ven los encabezados."
            settings={safeConfig.titles}
            showStyleOptions
            onChange={(newSettings) =>
              updateTypography({ titles: newSettings })
            }
          />
        </Tabs.Item>
        <Tabs.Item label="Nombres de Productos">
          <TypographyControl
            label="Nombres de Productos"
            description="Personaliza cómo se ven los nombres."
            settings={safeConfig.texts}
            showStyleOptions
            onChange={(newSettings) =>
              updateTypography({ texts: newSettings })
            }
          />
        </Tabs.Item>
      </Tabs>
    </Box>
  );
};