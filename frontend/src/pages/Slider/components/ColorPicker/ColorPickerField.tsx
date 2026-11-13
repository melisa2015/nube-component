import React from 'react';
import { Box, Input, Link } from '@nimbus-ds/components';
import { Sketch } from '@uiw/react-color';
import styles from '../../Slider.module.css';

interface ColorPickerFieldProps {
  value: string;
  onChange: (value: string) => void;
  onBack: () => void;
}

const isValidHex = (value: string) =>
  /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(value);

const ColorPickerField: React.FC<ColorPickerFieldProps> = ({
  value,
  onChange,
  onBack,
}) => {
  return (
    <Box display="flex" flexDirection="column" gap="3">
      <Sketch color={value} onChange={(color) => onChange(color.hex)} />
      <Input
        type="text"
        value={value}
        onChange={(e) => {
          const val = e.target.value;
          if (val === '' || val.startsWith('#')) {
            onChange(val);
          }
        }}
        onBlur={(e) => {
          const val = e.target.value;
          if (isValidHex(val)) {
            onChange(val);
          } else {
            onChange('#000000');
          }
        }}
      />

      <Link
        as="a"
        appearance="primary"
        textDecoration="none"
        className={styles.link}
        onClick={onBack}
      >
        Colores sugeridos
      </Link>
    </Box>
  );
};

export default ColorPickerField;