import React from 'react';
import { Accordion, Text } from '@nimbus-ds/components';
import ColorSwatchPicker from './ColorSwatchPicker';
import ColorPickerField from './ColorPickerField';
import styles from '../../Slider.module.css';
import type { ColorPickerType } from './colorpicker.types';
import { HelpTooltip } from '@/components';

const ColorDot = ({ color }: { color: string }) => (
  <span className={styles.circleheader} style={{ backgroundColor: color }} />
);

const COLOR_FIELD_HELP: Record<ColorPickerType, string> = {
  background: 'Color de fondo de este elemento.',
  text: 'Color del texto de este elemento.',
  border: 'Color del borde de la card del producto.',
};

interface Props {
  title: string;
  value: string;
  type: ColorPickerType;
  activePicker: ColorPickerType | null;
  setActivePicker: (v: ColorPickerType | null) => void;
  selectedItem: string | null;
  setSelectedItem: (v: string | null) => void;
  onChange: (value: string) => void;
  index: string;
  isOpen: boolean;
}

const ColorAccordionField: React.FC<Props> = ({
  title,
  value,
  type,
  activePicker,
  setActivePicker,
  setSelectedItem,
  onChange,
  index,
  isOpen,
}) => {
  return (
    <Accordion.Item index={index}>
      <Accordion.Header
        id={`acordionitem${index}`}
        noIconToggle
        borderTop="none"
        borderBottom="none"
      >
        <ColorDot color={value} />
        <HelpTooltip content={COLOR_FIELD_HELP[type]}>
          <Text color="neutral-textLow">{title}</Text>
        </HelpTooltip>
      </Accordion.Header>

      <Accordion.Body
        className={isOpen ? styles.headerOpen : undefined}
      >
        {activePicker === type ? (
          <ColorPickerField
            value={value}
            onChange={onChange}
            onBack={() => setActivePicker(null)}
          />
        ) : (
          <ColorSwatchPicker
            value={value}
            onChange={onChange}
            onNewColor={() => setActivePicker(type)}
            onSelect={() => setSelectedItem(null)}
          />
        )}
      </Accordion.Body>
    </Accordion.Item>
  );
};

export default ColorAccordionField;