import React from 'react';
import {
  Box,
  Card,
  Tabs,
  Text,
  Title,
  Alert,
} from '@nimbus-ds/components';
import '@nimbus-ds/styles/dist/index.css';
import StrategyBannerForm from '../components/Extras/StrategyBannerForm';
import BannerDataProvider from '../dataprovider/BannersDataProvider';
import { STRATEGY_TABS } from '../utils/multistrategyconfig';

interface BannerSectionProps {
  globalHash: string;
}

const BannerSection: React.FC<BannerSectionProps> = ({
  globalHash,
}) => {
  return (
    <BannerDataProvider>
      {({ strategies, isLoadingStrategies, onSaveStrategy }) => (
        <Box mt="4">
          {/* INFO CARD */}
          <Card>
            <Card.Body>
              <Box display="flex" flexDirection="column" gap="2">
                <Title as="h3">Configuración de Recomendaciones</Title>

                <Text color="neutral-textLow">
                  Configura las recomendaciones para cada tipo de página.
                </Text>

                <Alert
                  appearance="primary"
                  title="Guía Configuración"
                >
                  <Text color="primary-textLow">
                    Configurar las recomendaciones para cada tipo
                    de página:
                  </Text>

                  <Text color="primary-textLow">
                    Los slots o posiciones, son los lugares disponibles para
                    banners.
                  </Text>
                </Alert>
              </Box>
            </Card.Body>
          </Card>

          <Tabs preSelectedTab={0}>
            {STRATEGY_TABS.map((tab) => (
              <Tabs.Item key={tab.type} label={tab.label}>
                <StrategyBannerForm
                  strategyType={tab.type}
                  config={strategies?.strategies?.[tab.type]}
                  description={tab.description}
                  isLoading={isLoadingStrategies}
                  onSave={onSaveStrategy}
                  globalHash={globalHash}
                />
              </Tabs.Item>
            ))}
          </Tabs>
        </Box>
      )}
    </BannerDataProvider>
  );
};

export default BannerSection;