import React from 'react';
import { Title, Box, Link } from '@nimbus-ds/components';
import styles from '../../Slider.module.css';

interface Props {
  value: string;
  onChange: (color: string) => void;
  onSelect?: () => void;
  onNewColor?: () => void;
}

const COLORS = [
  '#f59e0b', '#facc15', '#14b8a6', '#10b981',
  '#d97706', '#ea580c', '#22c55e', '#2ecc71',
  '#c0392b', '#e74c3c', '#2980b9', '#3498db',
  '#8e44ad', '#9b59b6', '#2c3e50', '#34495e',
  '#000000', '#7f8c8d', '#ecf0f1', '#ffffff'
];

const ColorSwatchPicker: React.FC<Props> = ({ value, onChange, onSelect, onNewColor }) => {
  return (
    <Box display="flex" flexDirection="column" gap="4" marginBottom="5">
      <Title as="h6" fontWeight="bold" className={styles.titlepicker}>
        Otros colores
      </Title>
      <Box
        className={styles.grid}
        display="grid"
        gridTemplateColumns="repeat(4, 1fr)"
        gridGap="3-5"
      >
        {COLORS.map((color) => (
          <button
            key={color}
            type="button"
            className={`${styles.circle} ${value === color ? styles.active : ''}`}
            style={{ backgroundColor: color, width: 50, height: 50 }}
            onClick={() => {
              onChange(color);
              onSelect?.();
              (document.activeElement as HTMLElement)?.blur?.();
            }}
          />
        ))}
      </Box>
      <Link
        as="a"
        appearance="primary"
        textDecoration="none"
        className={styles.link}
        onClick={onNewColor}
      >
        Nuevo color
      </Link>
    </Box>
  );
};

export default ColorSwatchPicker;
