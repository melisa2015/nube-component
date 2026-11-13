import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  Text,
  Title,
  Toggle,
  Alert,
  Select,
  Icon,
  Spinner,
} from '@nimbus-ds/components';
import { TrashIcon } from '@nimbus-ds/icons';
import '@nimbus-ds/styles/dist/index.css';
import tokens from '@nimbus-ds/tokens/dist/js/tokens';
import {
  BannerPosition,
  IBannerStrategySettings,
  StrategyType,
} from '../../slider.types';
import {
  idBannerOptions,
  slotBannerOptions,
} from '../../utils/strategysconfig';

interface StrategyBannerFormProps {
  strategyType: StrategyType;
  config?: IBannerStrategySettings;
  description: string;
  isLoading: boolean;
  onSave: (
    strategyType: StrategyType,
    hash: string,
    enabled: boolean,
    bannerSlot: BannerPosition[],
  ) => Promise<void>;
  globalHash: string;
}

const StrategyBannerForm: React.FC<StrategyBannerFormProps> = ({
  strategyType,
  config,
  description,
  isLoading,
  onSave,
  globalHash,
}) => {
  const [BannerSlots, setBannerSlots] = useState<BannerPosition[]>([]);
  const [enabled, setEnabled] = useState(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (!config) {
      setBannerSlots([]);
      setEnabled(false);
      return;
    }

    setBannerSlots(config.banners ?? []);
    setEnabled(config.enabled);
  }, [config]);

  const handleAddBanner = () => {
    // Validar si todas las filas existentes están completas
    const incompleteRow = BannerSlots.some(
      (slot) => !slot.banner_number || !slot.slot,
    );

    if (incompleteRow) {
      setErrorMessage(
        'Por favor completa la fila antes de agregar un nuevo banner.',
      );
      return;
    }

    const usedValues = BannerSlots.map((slot) => slot.banner_number);
    const availableValues = idBannerOptions[strategyType]
      .map((opt) => opt.value)
      .filter((v) => v !== '' && !usedValues.includes(v));

    if (availableValues.length === 0) {
      setErrorMessage('No hay más banners disponibles para agregar.');
      return;
    }

    setBannerSlots([
      ...BannerSlots,
      { banner_number: '', banner_id: '', slot: '' },
    ]);
    setErrorMessage('');
  };

  const handleDeleteBanner = (indexToDelete: number) => {
    const updated = BannerSlots.filter((_, index) => index !== indexToDelete);

    setBannerSlots(updated);

    if (updated.length === 0) {
      setEnabled(false);
    }
  };

  const handleBannerChange = (
    index: number,
    key: 'banner_number' | 'slot',
    value: string,
  ) => {
    const updated = [...BannerSlots];

    if (key === 'banner_number') {
      const selectedOption = idBannerOptions[strategyType].find(
        (option) => option.value === value,
      );

      updated[index].banner_number = value;
      updated[index].banner_id = selectedOption?.label || '';
    } else {
      updated[index].slot = value;
    }

    setBannerSlots(updated);
  };

  const getAvailableBanners = (index: number) => {
    const selectedValues = BannerSlots.map((slot) => slot.banner_number).filter(
      (v) => v !== '',
    );
    return idBannerOptions[strategyType].filter(
      (option) =>
        option.value === '' ||
        !selectedValues.includes(option.value) ||
        option.value === BannerSlots[index].banner_number,
    );
  };

  const handleSave = async () => {
    if (!globalHash.trim()) {
      setErrorMessage('Por favor ingresa un hash');
      return;
    }

    const hasBanners = BannerSlots.length > 0;

    const hasIncompleteBanner = BannerSlots.some(
      (slot) => !slot.banner_number || !slot.slot,
    );

    // Caso permitido:
    // enabled false + sin filas
    const canSaveDisabledWithoutBanners = !enabled && !hasBanners;

    // Caso permitido:
    // enabled true + todas las filas completas
    const canSaveEnabledWithBanners =
      enabled && hasBanners && !hasIncompleteBanner;

    if (!canSaveDisabledWithoutBanners && !canSaveEnabledWithBanners) {
      setErrorMessage(
        'Por favor selecciona banner, slot de cada fila, y habilita estrategia',
      );
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage('');
      setSuccessMessage('');

      await onSave(strategyType, globalHash, enabled, BannerSlots);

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
      {/* Configuration Card */}
      <Card>
        <Card.Header>
          <Title as="h4">Configuración - {strategyType.toUpperCase()}</Title>
          <Text fontSize="caption" color="neutral-textLow">
            {description}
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

              {BannerSlots.length === 0 ? (
                <Box display="flex" flexDirection="column" gap="2" mt="2">
                  <Text color="neutral-textLow">
                    No hay banners configurados.
                    <br />
                    Debes agregar al menos un banner para habilitar la estrategia {strategyType}.
                  </Text>
                  <Button
                    onClick={handleAddBanner}
                    appearance="neutral"
                    style={{
                      marginTop: tokens.spacing[4].value,
                      marginBottom: tokens.spacing[4].value,
                    }}
                  >
                    Agregar banner
                  </Button>
                </Box>
              ) : (
                <>
                  <Box mt={tokens.spacing[4].value} mb={tokens.spacing[4].value}>
                    <Button onClick={handleAddBanner} appearance="neutral">
                      Agregar nuevo banner
                    </Button>
                  </Box>
                  {BannerSlots.map((slotItem, index) => (
                    <Box key={index} display="flex" gap="2" mt="2">
                      <Select
                        id={`banner-${index}`}
                        name={`banner-${index}`}
                        value={slotItem.banner_number}
                        onChange={(e) =>
                          handleBannerChange(index, 'banner_number', e.target.value)
                        }
                      >
                        {getAvailableBanners(index).map((option) => (
                          <Select.Option
                            key={option.value}
                            label={option.label}
                            value={option.value}
                          />
                        ))}
                      </Select>

                      <Select
                        id={`slot-${index}`}
                        name={`slot-${index}`}
                        value={slotItem.slot}
                        onChange={(e) =>
                          handleBannerChange(index, 'slot', e.target.value)
                        }
                      >
                        {slotBannerOptions[strategyType].map((option) => (
                          <Select.Option
                            key={option.value}
                            label={option.label}
                            value={option.value}
                          />
                        ))}
                      </Select>
                      <Icon
                        source={<TrashIcon size="medium" />}
                        color="danger-interactive"
                        aria-label="Eliminar"
                        onClick={() => handleDeleteBanner(index)}
                      />
                    </Box>
                  ))}
                </>
              )}

              <Box display="flex" gap="2" mt="2">
                <Toggle
                  name={`enabled-${strategyType}`}
                  checked={enabled}
                  disabled={BannerSlots.length === 0}
                  onChange={(e) => setEnabled(e.target.checked)}
                />
                <Text>Habilitar estrategia {strategyType}</Text>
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
            </>
          )}
        </Card.Body>
      </Card>
    </Box>
  );
};

export default StrategyBannerForm;

