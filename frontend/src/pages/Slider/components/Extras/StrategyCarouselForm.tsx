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
  ISliderStrategySettings,
  StrategyType,
  SliderStrategyType,
  SliderPosition,
} from '../../slider.types';
import {
  idCarouselOptions,
  slotCarouselOptions,
} from '../../utils/strategysconfig';
import { HelpTooltip } from '@/components';

interface StrategyCarouselFormProps {
  strategyType: StrategyType;
  config?: ISliderStrategySettings;
  noSearchConfig?: ISliderStrategySettings;
  description: string;
  isLoading: boolean;
  onSave: (
    strategyType: SliderStrategyType,
    hash: string,
    enabled: boolean,
    sliderSlot: SliderPosition[],
  ) => Promise<void>;
  globalHash: string;
}

const StrategyCarouselForm: React.FC<StrategyCarouselFormProps> = ({
  strategyType,
  config,
  noSearchConfig,
  description,
  isLoading,
  onSave,
  globalHash,
}) => {
  const [SliderSlots, setSliderSlots] = useState<SliderPosition[]>([]);
  const [searchFoundSliders, setSearchFoundSliders] = useState<SliderPosition[]>([
    { slider_number: '', slider_id: '', slot: '' },
  ]);
  const [searchNotFoundSliders, setSearchNotFoundSliders] = useState<SliderPosition[]>([
    { slider_number: '', slider_id: '', slot: '' },
  ]);
  const [enabled, setEnabled] = useState(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const resolveSliderId = (value: string, options: { label: string; value: string }[]) => {
    const option = options.find((o) => o.value === value);
    return option ? option.label : '';
  };

  useEffect(() => {
    if (strategyType === 'search') {
      const found = config?.sliders ?? [{ slider_number: '', slider_id: '', slot: '' }];
      const notFound = noSearchConfig?.sliders ?? [{ slider_number: '', slider_id: '', slot: '' }];

      setSearchFoundSliders(
        found.map((s) => ({
          ...s,
          slider_id: s.slider_number ? resolveSliderId(s.slider_number, idCarouselOptions.search) : '',
        })),
      );
      setSearchNotFoundSliders(
        notFound.map((s) => ({
          ...s,
          slider_id: s.slider_number ? resolveSliderId(s.slider_number, idCarouselOptions.nosearch) : '',
        })),
      );
      setEnabled(config?.enabled ?? false);
      return;
    }

    if (!config) {
      setSliderSlots([]);
      setEnabled(false);
      return;
    }

    setSliderSlots(config.sliders ?? []);
    setEnabled(config.enabled);
  }, [config, noSearchConfig, strategyType]);

  const handleAddCarousel = () => {
    // Validar si todas las filas existentes están completas
    const incompleteRow = SliderSlots.some(
      (slot) => !slot.slider_number || !slot.slot,
    );

    if (incompleteRow) {
      setErrorMessage(
        'Por favor completa la fila antes de agregar un nuevo carrusel.',
      );
      return;
    }

    const usedValues = SliderSlots.map((slot) => slot.slider_number);
    const availableValues = idCarouselOptions[strategyType]
      .map((opt) => opt.value)
      .filter((v) => v !== '' && !usedValues.includes(v));

    if (availableValues.length === 0) {
      setErrorMessage('No hay más carruseles disponibles para agregar.');
      return;
    }

    setSliderSlots([
      ...SliderSlots,
      { slider_number: '', slider_id: '', slot: '' },
    ]);
    setErrorMessage('');
  };

  const handleDeleteCarousel = (indexToDelete: number) => {
    const updated = SliderSlots.filter((_, index) => index !== indexToDelete);
    setSliderSlots(updated);
    if (updated.length === 0) {
      setEnabled(false);
    }
  };

  const handleSearchAddCarousel = (row: 'found' | 'notFound') => {
    const current = row === 'found' ? searchFoundSliders : searchNotFoundSliders;
    const options =
      row === 'notFound' ? idCarouselOptions.nosearch : idCarouselOptions.search;

    const incompleteRow = current.some(
      (slot) => !slot.slider_number || !slot.slot,
    );

    if (incompleteRow) {
      setErrorMessage(
        'Por favor completa la fila antes de agregar un nuevo carrusel.',
      );
      return;
    }

    const usedValues = current.map((slot) => slot.slider_number);
    const availableValues = options
      .map((opt) => opt.value)
      .filter((v) => v !== '' && !usedValues.includes(v));

    if (availableValues.length === 0) {
      setErrorMessage('No hay más carruseles disponibles para agregar.');
      return;
    }

    if (row === 'found') {
      setSearchFoundSliders([
        ...current,
        { slider_number: '', slider_id: '', slot: '' },
      ]);
    } else {
      setSearchNotFoundSliders([
        ...current,
        { slider_number: '', slider_id: '', slot: '' },
      ]);
    }
    setErrorMessage('');
  };

  const handleSearchDeleteCarousel = (
    row: 'found' | 'notFound',
    indexToDelete: number,
  ) => {
    const current = row === 'found' ? searchFoundSliders : searchNotFoundSliders;
    const updated = current.filter((_, index) => index !== indexToDelete);
    if (row === 'found') {
      setSearchFoundSliders(updated);
    } else {
      setSearchNotFoundSliders(updated);
    }
    if (updated.length === 0) {
      setEnabled(false);
    }
  };

  const handleSearchCarouselChange = (
    row: 'found' | 'notFound',
    index: number,
    key: 'slider_number' | 'slot',
    value: string,
  ) => {
    const current = row === 'found' ? searchFoundSliders : searchNotFoundSliders;
    const options =
      row === 'notFound' ? idCarouselOptions.nosearch : idCarouselOptions.search;
    const updated = [...current];

    if (key === 'slider_number') {
      const selectedOption = options.find((option) => option.value === value);
      updated[index].slider_number = value;
      updated[index].slider_id = selectedOption?.label || '';
    } else {
      updated[index].slot = value;
    }

    if (row === 'found') {
      setSearchFoundSliders(updated);
    } else {
      setSearchNotFoundSliders(updated);
    }
  };

  const handleCarouselChange = (
    index: number,
    key: 'slider_number' | 'slot',
    value: string,
  ) => {
    const updated = [...SliderSlots];

    if (key === 'slider_number') {
      const selectedOption = idCarouselOptions[strategyType].find(
        (option) => option.value === value,
      );

      updated[index].slider_number = value;
      updated[index].slider_id = selectedOption?.label || '';
    } else {
      updated[index].slot = value;
    }

    setSliderSlots(updated);
  };

  const getAvailableCarousels = (index: number) => {
    const selectedValues = SliderSlots.map((slot) => slot.slider_number).filter(
      (v) => v !== '',
    );
    return idCarouselOptions[strategyType].filter(
      (option) =>
        option.value === '' ||
        !selectedValues.includes(option.value) ||
        option.value === SliderSlots[index].slider_number,
    );
  };

  const getAvailableSearchCarousels = (row: 'found' | 'notFound', index: number) => {
    const current = row === 'found' ? searchFoundSliders : searchNotFoundSliders;
    const options =
      row === 'notFound' ? idCarouselOptions.nosearch : idCarouselOptions.search;

    const selectedValues = current.map((slot) => slot.slider_number).filter(
      (v) => v !== '',
    );
    return options.filter(
      (option) =>
        option.value === '' ||
        !selectedValues.includes(option.value) ||
        option.value === current[index].slider_number,
    );
  };

  const handleSaveSearch = async () => {
    if (!globalHash.trim()) {
      setErrorMessage('Por favor ingresa un hash');
      return;
    }

    const rows = [searchFoundSliders, searchNotFoundSliders];
    const allComplete = rows.every((row) =>
      row.every((r) => r.slider_number && r.slot),
    );
    const allEmpty = rows.every((row) =>
      row.every((r) => !r.slider_number && !r.slot),
    );

    if (!(enabled ? allComplete : allEmpty)) {
      setErrorMessage(
        'Por favor selecciona carrusel y slot para cada búsqueda, y habilita la estrategia',
      );
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage('');
      setSuccessMessage('');

      await onSave(strategyType, globalHash, enabled, searchFoundSliders);
      await onSave('no-search', globalHash, enabled, searchNotFoundSliders);

      setSuccessMessage('¡Configuración guardada exitosamente!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error: unknown) {
      const err = error as { message?: string };
      setErrorMessage(err.message || 'Error al guardar la configuración');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSave = async () => {
    if (!globalHash.trim()) {
      setErrorMessage('Por favor ingresa un hash');
      return;
    }

    const hasCarousels = SliderSlots.length > 0;

    const hasIncompleteCarousel = SliderSlots.some(
      (slot) => !slot.slider_number || !slot.slot,
    );

    // Caso permitido:
    // enabled = false y sin filas
    const canSaveDisabledWithoutCarousels = !enabled && !hasCarousels;

    // Caso permitido:
    // enabled = true y todas las filas completas
    const canSaveEnabledWithCarousels =
      enabled && hasCarousels && !hasIncompleteCarousel;

    if (!canSaveDisabledWithoutCarousels && !canSaveEnabledWithCarousels) {
      setErrorMessage(
        'Por favor selecciona carrusel, slot de cada fila, y habilita estrategia',
      );
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage('');
      setSuccessMessage('');

      await onSave(strategyType, globalHash, enabled, SliderSlots);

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

              {strategyType === 'search' && (
                <>
                  <Box display="flex" flexDirection="column" gap="2" mt="2">
                    <Box>
                      <Text color="neutral-textLow">Búsqueda encontrada</Text>
                      {searchFoundSliders.length === 0 ? (
                        <Box mt="1">
                          <Button
                            onClick={() => handleSearchAddCarousel('found')}
                            appearance="neutral"
                            style={{
                              marginTop: tokens.spacing[4].value,
                              marginBottom: tokens.spacing[4].value,
                            }}
                          >
                            Agregar carrusel
                          </Button>
                        </Box>
                      ) : (
                        <>
                          <Box mt="1">
                            <Button
                              onClick={() => handleSearchAddCarousel('found')}
                              appearance="neutral"
                            >
                              Agregar nuevo carrusel
                            </Button>
                          </Box>
                          {searchFoundSliders.map((slotItem, index) => (
                            <Box key={index} display="flex" gap="2" mt="2">
                              <Select
                                id={`search-found-carousel-${index}`}
                                name={`search-found-carousel-${index}`}
                                value={slotItem.slider_number}
                                onChange={(e) =>
                                  handleSearchCarouselChange(
                                    'found',
                                    index,
                                    'slider_number',
                                    e.target.value,
                                  )
                                }
                              >
                                {getAvailableSearchCarousels('found', index).map(
                                  (option) => (
                                    <Select.Option
                                      key={option.value}
                                      label={option.label}
                                      value={option.value}
                                    />
                                  ),
                                )}
                              </Select>

                              <Select
                                id={`search-found-slot-${index}`}
                                name={`search-found-slot-${index}`}
                                value={slotItem.slot}
                                onChange={(e) =>
                                  handleSearchCarouselChange(
                                    'found',
                                    index,
                                    'slot',
                                    e.target.value,
                                  )
                                }
                              >
                                {slotCarouselOptions[strategyType].map(
                                  (option) => (
                                    <Select.Option
                                      key={option.value}
                                      label={option.label}
                                      value={option.value}
                                    />
                                  ),
                                )}
                              </Select>
                              <Icon
                                source={<TrashIcon size="medium" />}
                                color="danger-interactive"
                                aria-label="Eliminar"
                                onClick={() =>
                                  handleSearchDeleteCarousel('found', index)
                                }
                              />
                            </Box>
                          ))}
                        </>
                      )}
                    </Box>

                    <Box mt="3">
                      <Text color="neutral-textLow">Búsqueda no encontrada</Text>
                      {searchNotFoundSliders.length === 0 ? (
                        <Box mt="1">
                          <Button
                            onClick={() => handleSearchAddCarousel('notFound')}
                            appearance="neutral"
                            style={{
                              marginTop: tokens.spacing[4].value,
                              marginBottom: tokens.spacing[4].value,
                            }}
                          >
                            Agregar carrusel
                          </Button>
                        </Box>
                      ) : (
                        <>
                          <Box mt="1">
                            <Button
                              onClick={() => handleSearchAddCarousel('notFound')}
                              appearance="neutral"
                            >
                              Agregar nuevo carrusel
                            </Button>
                          </Box>
                          {searchNotFoundSliders.map((slotItem, index) => (
                            <Box key={index} display="flex" gap="2" mt="2">
                              <Select
                                id={`search-notfound-carousel-${index}`}
                                name={`search-notfound-carousel-${index}`}
                                value={slotItem.slider_number}
                                onChange={(e) =>
                                  handleSearchCarouselChange(
                                    'notFound',
                                    index,
                                    'slider_number',
                                    e.target.value,
                                  )
                                }
                              >
                                {getAvailableSearchCarousels('notFound', index).map(
                                  (option) => (
                                    <Select.Option
                                      key={option.value}
                                      label={option.label}
                                      value={option.value}
                                    />
                                  ),
                                )}
                              </Select>

                              <Select
                                id={`search-notfound-slot-${index}`}
                                name={`search-notfound-slot-${index}`}
                                value={slotItem.slot}
                                onChange={(e) =>
                                  handleSearchCarouselChange(
                                    'notFound',
                                    index,
                                    'slot',
                                    e.target.value,
                                  )
                                }
                              >
                                {slotCarouselOptions[strategyType].map(
                                  (option) => (
                                    <Select.Option
                                      key={option.value}
                                      label={option.label}
                                      value={option.value}
                                    />
                                  ),
                                )}
                              </Select>
                              <Icon
                                source={<TrashIcon size="medium" />}
                                color="danger-interactive"
                                aria-label="Eliminar"
                                onClick={() =>
                                  handleSearchDeleteCarousel('notFound', index)
                                }
                              />
                            </Box>
                          ))}
                        </>
                      )}
                    </Box>
                  </Box>

                  <Box display="flex" gap="2" mt="2">
                    <Toggle
                      name={`enabled-${strategyType}`}
                      checked={enabled}
                      onChange={(e) => setEnabled(e.target.checked)}
                    />
                    <HelpTooltip content="Activá para que estos carruseles se muestren en los resultados de búsqueda.">
                      <Text>Habilitar estrategia {strategyType}</Text>
                    </HelpTooltip>
                  </Box>

                  <Box display="flex" gap="2" mt="2">
                    <Button
                      onClick={handleSaveSearch}
                      appearance="primary"
                      disabled={isSaving || isLoading}
                    >
                      {isSaving ? 'Guardando...' : 'Guardar Configuración'}
                    </Button>
                  </Box>
                </>
              )}

              {strategyType !== 'search' && (
                <>
              {SliderSlots.length === 0 ? (
                <Box display="flex" flexDirection="column" gap="2" mt="2">
                  <Text color="neutral-textLow">
                    No hay carruseles configurados.
                    <br />
                    Debes agregar al menos un carrusel para habilitar la
                    estrategia {strategyType}.
                  </Text>
                  <Button
                    onClick={handleAddCarousel}
                    appearance="neutral"
                    style={{
                      marginTop: tokens.spacing[4].value,
                      marginBottom: tokens.spacing[4].value,
                    }}
                  >
                    Agregar carrusel
                  </Button>
                </Box>
              ) : (
                <>
                  <Box
                    mt={tokens.spacing[4].value}
                    mb={tokens.spacing[4].value}
                  >
                    <Button onClick={handleAddCarousel} appearance="neutral">
                      Agregar nuevo carrusel
                    </Button>
                  </Box>
                  {SliderSlots.map((slotItem, index) => (
                    <Box key={index} display="flex" gap="2" mt="2">
                      <Select
                        id={`carousel-${index}`}
                        name={`carousel-${index}`}
                        value={slotItem.slider_number}
                        onChange={(e) =>
                          handleCarouselChange(
                            index,
                            'slider_number',
                            e.target.value,
                          )
                        }
                      >
                        {getAvailableCarousels(index).map((option) => (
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
                          handleCarouselChange(index, 'slot', e.target.value)
                        }
                      >
                        {slotCarouselOptions[strategyType].map((option) => (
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
                        onClick={() => handleDeleteCarousel(index)}
                      />
                    </Box>
                  ))}
                </>
              )}

              <Box display="flex" gap="2" mt="2">
                <Toggle
                  name={`enabled-${strategyType}`}
                  checked={enabled}
                  disabled={SliderSlots.length === 0}
                  onChange={(e) => setEnabled(e.target.checked)}
                />
                <HelpTooltip content="Activá para que esta recomendación se muestre en la tienda. Necesitás al menos un carrusel con ubicación asignada.">
                  <Text>Habilitar estrategia {strategyType}</Text>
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
                </>
              )}
            </>
          )}
        </Card.Body>
      </Card>
    </Box>
  );
};

export default StrategyCarouselForm;
