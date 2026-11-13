import React, { useEffect, useState } from 'react';
import '@nimbus-ds/styles/dist/index.css';
import { Layout, Page } from '@nimbus-ds/patterns';
import { Alert, Box, Button, Card, Input, Spinner, Tabs, Text, Title } from '@nimbus-ds/components';
import BannerSection from './components/Banner';
import CarouselSection from './components/Carousel';
import ModalSection from './components/Modal';
import { HelpTooltip } from '@/components';
import { useFetch } from '@/hooks';
import { ISliderConfig } from './slider.types';

const Slider: React.FC = () => {
  const { request } = useFetch();

  const [globalHash, setGlobalHash] = useState<string>('');
  const [isLoadingHash, setIsLoadingHash] = useState<boolean>(true);
  const [isSavingHash, setIsSavingHash] = useState<boolean>(false);
  const [hashSuccessMessage, setHashSuccessMessage] = useState<string | null>(null);
  const [hashErrorMessage, setHashErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchHashConfig = async () => {
      try {
        const response = await request<ISliderConfig>({
          url: '/setting/init',
          method: 'GET',
        });
        setGlobalHash(response.content?.hash || '');
      } catch (error) {
        console.error('Error cargando la configuración del hash:', error);
      } finally {
        setIsLoadingHash(false);
      }
    };

    fetchHashConfig();
  }, [request]);

  const handleSaveHash = async () => {
    setIsSavingHash(true);
    setHashSuccessMessage(null);
    setHashErrorMessage(null);

    try {
      await request<ISliderConfig>({
        url: '/admin/init/setting',
        method: 'POST',
        data: { hash: globalHash, enabled: true },
      });
      setHashSuccessMessage('Hash guardado correctamente.');
    } catch (error) {
      console.error('Error guardando el hash:', error);
      setHashErrorMessage('No se pudo guardar el hash. Intentá de nuevo.');
    } finally {
      setIsSavingHash(false);
    }
  };

  return (
    <Page
      maxWidth="1200px"
      minHeight={{
        xs: 'calc(100vh - 65px)',
        md: 'calc(100vh - 66px)',
        lg: 'calc(100vh - 66px)',
      }}
    >
      <Page.Header title="Configuración de aplicación Vrein" />
      <Page.Body px={{ xs: '4', md: '6' }}>
        <Layout columns="1">
          <Layout.Section>
            <Box display="flex" flexDirection="column" gap="4">
              <Tabs preSelectedTab={0}>
                <Tabs.Item label="Configuración General">
                  <Box mt="4">
                    <Card>
                      <Card.Header>
                        <HelpTooltip content="Identificador único que conecta tu tienda con Vrein. 
                        Se usa para todas las recomendaciones y sus configuraciones asociadas, no hace falta uno distinto por sección.">
                          <Title as="h4">Hash</Title>
                        </HelpTooltip>
                        <Text fontSize="caption" color="neutral-textLow">
                          Este hash será utilizado por todas las recomendaciones.
                        </Text>
                      </Card.Header>
                      <Card.Body>
                        {isLoadingHash ? (
                          <Box display="flex" justifyContent="center" py="4">
                            <Spinner size="large" />
                          </Box>
                        ) : (
                          <Box display="flex" flexDirection="column" gap="4">
                            {hashSuccessMessage && (
                              <Alert appearance="success" title="Éxito">
                                {hashSuccessMessage}
                              </Alert>
                            )}
                            {hashErrorMessage && (
                              <Alert appearance="danger" title="Error">
                                {hashErrorMessage}
                              </Alert>
                            )}
                            <Input
                              placeholder="Ingresa el hash global"
                              value={globalHash}
                              onChange={(e) => setGlobalHash(e.target.value)}
                            />
                            <Box display="flex">
                              <Button
                                onClick={handleSaveHash}
                                appearance="primary"
                                disabled={isSavingHash || !globalHash.trim()}
                              >
                                {isSavingHash ? 'Guardando...' : 'Guardar'}
                              </Button>
                            </Box>
                          </Box>
                        )}
                      </Card.Body>
                    </Card>
                  </Box>
                </Tabs.Item>
                <Tabs.Item label="Carruseles y Banners">
                  <Box mt="4">
                    <Tabs preSelectedTab={0}>
                      <Tabs.Item label="Carruseles">
                        <CarouselSection globalHash={globalHash} />
                      </Tabs.Item>
                      <Tabs.Item label="Banners">
                        <BannerSection globalHash={globalHash} />
                      </Tabs.Item>
                      <Tabs.Item label="Modals">
                        <ModalSection globalHash={globalHash} />
                      </Tabs.Item>
                    </Tabs>
                  </Box>
                </Tabs.Item>
              </Tabs>
            </Box>
          </Layout.Section>
        </Layout>
      </Page.Body>
    </Page>
  );
};

export default Slider;
