import React from 'react';
import { Accordion, Box, Select, Tabs, Text } from '@nimbus-ds/components';
import ColorAccordionField from '../ColorPicker/ColorAccordionField';
import {
  discountDisplay,
  IColorFieldVrein,
  ITagVrein,
  TagPositionVrein,
} from '../../slider.types';
import type { ColorPickerType } from '../ColorPicker/colorpicker.types';

interface Props {
  cucardas: ITagVrein[];
  updateCucarda: (id: string, patch: Partial<ITagVrein>) => void;
}

interface TagContentProps {
  cucarda: ITagVrein;
  cucardas: ITagVrein[];
  updateCucarda: (id: string, patch: Partial<ITagVrein>) => void;
  children?: React.ReactNode;
}

const POSICIONES_TAG: { value: TagPositionVrein; label: string }[] = [
  { value: 'topright', label: 'Top Right' },
  { value: 'topleft', label: 'Top Left' },
  { value: 'topcenter', label: 'Top Center' },
  { value: 'bottomright', label: 'Bottom Right' },
  { value: 'bottomleft', label: 'Bottom Left' },
  { value: 'bottomcenter', label: 'Bottom Center' },
];

const POSICIONES_INFO: { value: TagPositionVrein; label: string }[] = [
  { value: 'toprightinf', label: 'Top Right Info' },
  { value: 'topleftinf', label: 'Top Left Info' },
  { value: 'topcenterinf', label: 'Top Center Info' },
  { value: 'bottomrightinf', label: 'Bottom Right Info' },
  { value: 'bottomleftinf', label: 'Bottom Left Info' },
  { value: 'bottomcenterinf', label: 'Bottom Center Info' },
];

const TagContent: React.FC<TagContentProps> = ({
  cucarda,
  cucardas,
  updateCucarda,
  children,
}) => {
  const [selectedItem, setSelectedItem] = React.useState<string | null>(null);
  const [pickerType, setPickerType] = React.useState<ColorPickerType | null>(
    null,
  );

  const posicionesOcupadas = cucardas
    .filter((c) => c.id !== cucarda.id)
    .map((c) => c.position);

  const posiciones =
    cucarda.id === 'discount' && cucarda.displaytype === 'tag'
      ? [...POSICIONES_TAG, ...POSICIONES_INFO]
      : POSICIONES_TAG;

  const colorFields: IColorFieldVrein[] = [
    {
      title: 'Color de fondo',
      type: 'background',
      value: cucarda.background,
      onChange: (value: string) =>
        updateCucarda(cucarda.id, { background: value }),
    },
    {
      title: 'Color de texto',
      type: 'text',
      value: cucarda.text,
      onChange: (value: string) => updateCucarda(cucarda.id, { text: value }),
    },
  ];

  return (
    <Box
      id="settingsTags"
      display="flex"
      flexDirection="row"
      gap="2"
      alignItems="flex-start"
      flex="1"
    >
      <Box display="flex" flexDirection="column" gap="2" borderWidth="1">
        <Accordion
          id="acordionColor"
          selectedItem={selectedItem ?? undefined}
          onItemSelect={setSelectedItem}
        >
          {colorFields.map((field, index) => (
            <ColorAccordionField
              key={field.type}
              index={String(index)}
              title={field.title}
              value={field.value}
              type={field.type}
              activePicker={pickerType}
              setActivePicker={setPickerType}
              selectedItem={selectedItem}
              setSelectedItem={setSelectedItem}
              onChange={field.onChange}
              isOpen={selectedItem === String(index)}
            />
          ))}
        </Accordion>
      </Box>

      <Box paddingBottom="none" paddingTop="none">
        {children}
        {cucarda.id !== 'discount' || cucarda.displaytype === 'tag' ? (
          <Select
            id={`position-${cucarda.id}`}
            name={`position-${cucarda.id}`}
            value={cucarda.position ?? ''}
            onChange={(e) =>
              updateCucarda(cucarda.id, {
                position: e.target.value
                  ? (e.target.value as TagPositionVrein)
                  : undefined,
              })
            }
          >
            <Select.Option
              label="Seleccioná la posición del tag"
              value=""
              disabled
            />

            {posiciones.map((posicion) => (
              <Select.Option
                key={posicion.value}
                value={posicion.value}
                label={posicion.label}
                disabled={posicionesOcupadas.includes(posicion.value)}
              />
            ))}
          </Select>
        ) : null}
      </Box>
    </Box>
  );
};

const SettingsTags: React.FC<Props> = ({ cucardas, updateCucarda }) => {
  return (
    <Box
      id="settingsTagsBDW"
      borderColor="neutral-interactive"
      borderStyle="dashed"
      borderWidth="1"
      padding="4"
      display="flex"
      flexDirection="column"
      gap="5"
    >
      <Text fontSize="caption" color="neutral-textLow">
        Configurá el color y la posición de cada etiqueta (envío gratis,
        descuento) que se muestra sobre las cards de producto.
      </Text>

      <Tabs preSelectedTab={0}>
        {(cucardas ?? []).map((cucarda) => (
          <Tabs.Item key={cucarda.id} label={cucarda.name}>
            <TagContent
              cucarda={cucarda}
              cucardas={cucardas}
              updateCucarda={updateCucarda}
            >
              {cucarda.id === 'discount' && (
                <Box marginBottom="4">
                  <Select
                    id={`display-type-${cucarda.id}`}
                    name="display-type"
                    value={cucarda.displaytype ?? ''}
                    onChange={(e) =>
                      updateCucarda(cucarda.id, {
                        displaytype: e.target.value as discountDisplay,
                        position:
                          e.target.value === 'infocard'
                            ? undefined
                            : cucarda.position,
                      })
                    }
                  >
                    <Select.Option
                      label="Seleccioná el tipo de visualización"
                      value=""
                      disabled
                    />
                    <Select.Option label="Etiqueta (tag/cucarda)" value="tag" />
                    <Select.Option
                      label="Información dentro de la card"
                      value="infocard"
                    />
                  </Select>
                </Box>
              )}
            </TagContent>
          </Tabs.Item>
        ))}
      </Tabs>
    </Box>
  );
};

export default SettingsTags;