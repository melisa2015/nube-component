import React from 'react';
import { Tooltip } from '@nimbus-ds/components';

interface IHelpTooltip {
  content: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  children: React.ReactNode;
}

const HelpTooltip: React.FC<IHelpTooltip> = ({
  content,
  position = 'top',
  children,
}) => (
  <Tooltip content={content} position={position} arrow>
    {children}
  </Tooltip>
);

export default HelpTooltip;
