import React, { useMemo } from 'react';
import { Sortable } from '@nimbus-ds/patterns';
import { Box, Text } from '@nimbus-ds/components';
import { CardElementIdVrein } from '../../slider.types';
import { DragDotsIcon } from '@nimbus-ds/icons';

interface Props {
  order: CardElementIdVrein[];
  onChange: (order: CardElementIdVrein[]) => void;
}

const labels: Record<CardElementIdVrein, string> = {
  name: 'Nombre del Producto',
  price: 'Precio',
  pricedisc: 'Precio tachado',
  porcentage: 'Porcentaje OFF',
};

const CardElementsOrder: React.FC<Props> = ({ order, onChange }) => {
  const items = useMemo(
    () =>
      order.map((id) => ({
        id,
        content: labels[id],
      })),
    [order],
  );

  return (
    <Sortable
      items={items}
      orientation="vertical"
      onReorder={(newItems) =>
        onChange(newItems.map((item) => item.id as CardElementIdVrein))
      }
    >
      <Box
        display="flex"
        flexDirection="column"
        width="100%"
        overflow="hidden"
        cursor="grab"
      >
        {items.map((item) => (
          <Sortable.Item key={item.id} id={item.id}>
            <Box display="flex" flexDirection="row" alignItems="center" gap="2">
              <DragDotsIcon size="small" />
              <Text>{item.content}</Text>
            </Box>
          </Sortable.Item>
        ))}
      </Box>
    </Sortable>
  );
};

export default CardElementsOrder;