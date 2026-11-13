import React, { useEffect, useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Box, Text, ToastProvider } from '@nimbus-ds/components';
import { ErrorBoundary, connect, iAmReady } from '@tiendanube/nexo';
import Router from '@/app/Router';

import nexo from './NexoClient';
import NexoSyncRoute from './NexoSyncRoute';
import { DarkModeProvider } from './DarkModeProvider';
import './I18n';

const App: React.FC = () => {
  const [isConnect, setIsConnect] = useState(false);

  useEffect(() => {
    // SOLO DEV LOCAL: connect(nexo) espera el handshake postMessage con el iframe real del
    // admin de TiendaNube. Corriendo standalone en el navegador no hay padre que responda y la
    // promesa nunca resuelve ni rechaza — se queda en "Conectando..." para siempre. VITE_DEV_JWT
    // ya marca "no hay iframe real"; reusamos esa bandera para saltear el handshake acá también.
    if (import.meta.env.VITE_DEV_JWT) {
      setIsConnect(true);
      return;
    }

    if (isConnect) {
      return;
    }

    let cancelled = false;

    connect(nexo)
      .then(async () => {
        if (cancelled) return;
        setIsConnect(true);
        iAmReady(nexo);
      })
      .catch((e) => {
        if (cancelled) return;
        console.log(e);
        setIsConnect(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isConnect]);
  if (!isConnect)
    return (
      <Box
        height="100vh"
        display="flex"
        justifyContent="center"
        alignItems="center"
      >
        <Text>Conectando...</Text>
      </Box>
    );

  return (
    <ErrorBoundary nexo={nexo}>
      <DarkModeProvider>
        <ToastProvider>
          <BrowserRouter>
            <NexoSyncRoute>
              <Router />
            </NexoSyncRoute>
          </BrowserRouter>
        </ToastProvider>
      </DarkModeProvider>
    </ErrorBoundary>
  );
};

export default App;
