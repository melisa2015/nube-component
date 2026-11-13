import React from 'react';
import {
  Box,
  Card,
  Text,
  Title,
  Alert,
} from '@nimbus-ds/components';
import '@nimbus-ds/styles/dist/index.css';
import StrategyModalForm from '../components/Extras/StrategyModalForm';
import ModalsDataProvider from '../dataprovider/ModalsDataProvider';

interface ModalSectionProps {
  globalHash: string;
}

const ModalSection: React.FC<ModalSectionProps> = ({
  globalHash,
}) => {
  return (
    <ModalsDataProvider>
      {({ strategies, isLoadingStrategies, onSaveStrategy }) => (
        <Box mt="4">
          {/* INFO CARD */}
          <Card>
            <Card.Body>
              <Box display="flex" flexDirection="column" gap="2">
                <Title as="h3">Configuración Modals</Title>

                <Text color="neutral-textLow">
                  Configura los modals de recomendaciones para tu tienda.
                </Text>

                <Alert
                  appearance="primary"
                  title="Guía Configuración"
                >
                  <Text color="primary-textLow">
                    Configurar los modals de recomendaciones para tu tienda.
                  </Text>
                </Alert>
              </Box>
            </Card.Body>
          </Card>

          <StrategyModalForm
            config={strategies}
            isLoading={isLoadingStrategies}
            onSave={onSaveStrategy}
            globalHash={globalHash}
          />
        </Box>
      )}
    </ModalsDataProvider>
  );
};

export default ModalSection;