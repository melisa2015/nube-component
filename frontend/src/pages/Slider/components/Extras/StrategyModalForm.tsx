import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  Text,
  Title,
  Toggle,
  Alert,
  Spinner,
} from '@nimbus-ds/components';
import '@nimbus-ds/styles/dist/index.css';
import { IModalStrategiesResponse } from '../../slider.types';
import { HelpTooltip } from '@/components';

interface StrategyModalFormProps {
  config: IModalStrategiesResponse | null;
  isLoading: boolean;
  onSave: (hash: string, enabled: boolean) => Promise<void>;
  globalHash: string;
}

const StrategyModalForm: React.FC<StrategyModalFormProps> = ({
  config,
  isLoading,
  onSave,
  globalHash,
}) => {
  const [enabled, setEnabled] = useState(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (!config) {
      setEnabled(false);
      return;
    }

    setEnabled(config.enabled);
  }, [config]);

  const handleSave = async () => {
    if (!globalHash.trim()) {
      setErrorMessage('Por favor ingresa un hash');
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage('');
      setSuccessMessage('');

      await onSave(globalHash, enabled);

      setSuccessMessage('¡Configuración guardada exitosamente!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error: unknown) {
      const err = error as { message?: string };
      setErrorMessage(err.message || 'Error al guardar la configuración');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Box display="flex" flexDirection="column" gap="4">
      <Card>
        <Card.Header>
          <Title as="h4">Configuración de modals</Title>
          <Text fontSize="caption" color="neutral-textLow">
            Habilita los modals de recomendaciones en tu tienda.
          </Text>
        </Card.Header>
        <Card.Body>
          {isLoading ? (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              py="6"
            >
              <Spinner size="large" />
            </Box>
          ) : (
            <>
              {successMessage && (
                <Alert appearance="success" title="Éxito">
                  {successMessage}
                </Alert>
              )}
              {errorMessage && (
                <Alert appearance="danger" title="Error">
                  {errorMessage}
                </Alert>
              )}

              <Box display="flex" flexDirection="column" gap="4" mt="2">
                <Text color="neutral-textLow">
                  Activa los modals de recomendaciones para toda la tienda.
                </Text>

                <Box display="flex" gap="2" mt="2">
                  <Toggle
                    name="enabled-modals"
                    checked={enabled}
                    onChange={(e) => setEnabled(e.target.checked)}
                  />
                  <HelpTooltip content="Activá para que los modals se muestren en la tienda.">
                    <Text>Habilitar modals</Text>
                  </HelpTooltip>
                </Box>

                <Box display="flex" gap="2" mt="2">
                  <Button
                    onClick={handleSave}
                    appearance="primary"
                    disabled={isSaving || isLoading}
                  >
                    {isSaving ? 'Guardando...' : 'Guardar Configuración'}
                  </Button>
                </Box>
              </Box>
            </>
          )}
        </Card.Body>
      </Card>
    </Box>
  );
};

export default StrategyModalForm;