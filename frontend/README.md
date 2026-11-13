# Nuvemshop react frontend native template for Native Apps

![License](https://img.shields.io/badge/license-MIT-blue)

Welcome to the repository for the React Native interface of Nuvemshop initial native app templates. This repository serves as a submodule for specific app templates, providing a starting point for development.

## Developer Resources

Here you will find essential resources to kickstart Nuvemshop native app development:

- [Introduction to Nuvemshop Apps](https://dev.nuvemshop.com.br/en/docs/getting-started)
- [App Authentication](https://dev.nuvemshop.com.br/en/docs/applications/overview#authenticating-your-application)
- [Nexo](https://dev.nuvemshop.com.br/en/docs/developer-tools/nexo)
- [Nimbus](https://dev.nuvemshop.com.br/en/docs/developer-tools/nimbus)
- [Nuvemshop API Library Documentation](https://dev.nuvemshop.com.br/en/docs/developer-tools/nuvemshop-api/)

## Configuring the project

Las variables de entorno del frontend se configuran en un `.env` en la raíz de esta carpeta (`frontend/`). Copiá el `.env.example` a `.env` y ajustá:

```bash
cp .env.example .env
```

Las variables que importan:

| Variable | Qué es |
| --- | --- |
| `VITE_API_BASE_URL` | Base de la API. **TIENE que incluir el prefijo de plataforma** (`/api/v1/platform/tiethandelijke`): el host no enruta `/slider/*` a secas y esas rutas devuelven 404. |
| `VITE_CLIENT_ID` | App id de la app en TiendaNube (Nexo). Debe coincidir con `TiendaNube__ClientId` del `.env` de la raíz del repo. |
| `VITE_DEV_JWT` | Solo dev local. Token ya firmado para saltear el iframe de Nexo; vacío = camino real. |

Ojo: el `.env` de la raíz del repo es del **backend** y Vite no lo lee — cada carpeta tiene el suyo.

En la imagen Docker These se hornean en el bundle en tiempo de build (ver `Dockerfile` y `docker-compose.yml`): si cambian, hay que `docker compose up -d --build`, no alcanza con reiniciar el contenedor.

## Authenticating and configuring the project

To successfully authenticate and integrate your application, follow the instructions provided in the API [configuration](https://github.com/TiendaNube/tiendanube-app-native-template-node/tree/main/api#configuring-environment-variables) and [authentication](https://github.com/TiendaNube/tiendanube-app-native-template-node/tree/main/api#authentication) guide.

## License

This repository is available as open-source under the terms of the [MIT License](https://opensource.org/license/mit/). Be sure to review and comply with the license guidelines when using this code.
