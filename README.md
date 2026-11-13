# 🧠 BrainDW Carousel para TiendaNube

![Licença](https://img.shields.io/badge/licença-MIT-blue)
![NubeSDK](https://img.shields.io/badge/NubeSDK-✅%20Implemented-green)
![BrainDW](https://img.shields.io/badge/BrainDW%20API-✅%20Integrated-orange)

Carousel inteligente con **recomendaciones personalizadas powered by BrainDW** para tiendas TiendaNube. Incluye implementación tradicional (JavaScript) y nueva implementación con **NubeSDK**.

## 🚀 INICIO RÁPIDO

### Para Desarrollo Local
```bash
# 1. Instalar dependencias
yarn install

# 2. Configurar TiendaNube (opcional para desarrollo)  
yarn setup:tiendanube

# 3. Levantar todos los servicios
yarn dev:all
```

### Para Deployment en Producción
```bash
# 1. Configuración y build
yarn setup:tiendanube
yarn build:production

# 2. Verificar antes de deployar
yarn verify
```

## 🎯 Características

- ✅ **Carrusel personalizable** con productos de **BrainDW API**
- ✅ **Panel de administración** para comerciantes  
- ✅ **Tres implementaciones**:
  - **JavaScript tradicional** (actual)
  - **NubeSDK** (nueva, optimizada)
  - **BrainDW Integration** (recomendaciones IA)
- ✅ **Analytics completo** y tracking de usuarios
- ✅ **Responsive** y optimizado móvil
- ✅ **Multilenguaje** (ES/EN/PT)

## 📁 Estructura del Proyecto

```
vrein-tiendanube/
├── frontend/               # Panel admin React + TypeScript
│   └── src/pages/Slider/   # Configuración del carrusel
├── nube-sdk-carousel/      # 🆕 NubeSDK implementation
│   ├── src/components/     # Componentes React + NubeSDK
│   ├── dist/main.min.js    # Script final para producción
│   └── docs/               # Documentación específica
└── docs/                   # Documentación general
```

## 🚀 Implementaciones Disponibles

### 1️⃣ Implementación Tradicional (Actual)
- JavaScript vanilla + DOM manipulation
- Compatible con todas las tiendas

### 2️⃣ Implementación NubeSDK (Nueva) ⭐
- React + Componentes nativos Tienda Nube  
- Mejor performance y experiencia
- Ubicado en: `nube-sdk-carousel/`

## 🛠️ Setup de Desarrollo

### Requisitos
- Node.js 16+ 
- NPM o Yarn

### Instalación Completa

```bash
# 1. Clonar repositorio
git clone [repo-url]
cd vrein-tiendanube

# 2. Instalar dependencias del frontend
cd frontend  
npm install

# 4. 🆕 Setup NubeSDK (nueva implementación)
cd ../nube-sdk-carousel
npm run setup  # Configuración automática completa
```

### Desarrollo

```bash
# Terminal 1: Panel Admin
cd frontend
npm run dev          # Puerto 5173

# Terminal 3: 🆕 NubeSDK (opcional)
cd nube-sdk-carousel
npm run dev          # Puerto 8080
```

## 🏗️ Deployment

### 🚀 NubeSDK (Implementación Recomendada)

```bash
cd nube-sdk-carousel

# Build optimizado con validaciones
npm run build:custom

# Upload dist/main.min.js a tu servidor
# Configurar en Partner Portal:
# ✅ Uses Nube SDK: ACTIVADO
# 📝 Script URL: https://tu-dominio.com/main.min.js
```

## 🔧 Configuración en Partner Portal

### Para Implementación Tradicional
```
Script URL: https://tu-dominio.com/slider-widget.js?store_id={store_id}&hash={hash}
Uses Nube SDK: ❌ Desactivado
```

### Para NubeSDK (Recomendado)
```  
Script URL: https://tu-dominio.com/main.min.js
Uses Nube SDK: ✅ ACTIVADO
Development URL: http://localhost:8080/main.min.js (para testing)
```

## 📖 Documentación Detallada

### Para Desarrolladores
- [📗 README Frontend](frontend/README.md) - Panel de administración  
- [📕 README NubeSDK](nube-sdk-carousel/README.md) - Implementación moderna
- [🔧 Guía Técnica](docs/guia-tecnica.md) - Desarrollo avanzado

### Para Comerciantes  
- [🛒 Guía del Comerciante](docs/guia-comerciante.md) - Cómo usar el carrusel
- [🧪 Testing Guide](docs/testing-guide.md) - QA y troubleshooting

## 🌟 Migración a NubeSDK

Si ya tienes la implementación tradicional funcionando:

### Ventajas de migrar:
- ✅ **Mejor performance** (componentes nativos)
- ✅ **UI consistente** con Tienda Nube
- ✅ **Menos mantenimiento** (updates automáticos)
- ✅ **Responsive automático** 
- ✅ **Accesibilidad** mejorada

### Pasos de migración:
1. **Setup NubeSDK**: `cd nube-sdk-carousel && npm run setup`
3. **Testing**: `npm run dev` + configurar Development URL  
4. **Deploy**: `npm run build:custom` + subir script
5. **Activar en Partner Portal**: "Uses Nube SDK" ✅

## 💡 Casos de Uso

- **E-commerce**: Productos destacados, ofertas, nuevos arrivals
- **Personalización**: Carruseles por categoría, temporada, región
- **Marketing**: Cross-selling, up-selling, productos relacionados
- **Content**: Banners promocionales, posts de blog

## Developer resources

Explore essential resources for developing Nuvemshop native apps using Node.js and React:

- [Introduction to Nuvemshop App Development](https://dev.nuvemshop.com.br/en/docs/applications/overview)
- [Nuvemshop API Library Documentation](https://dev.nuvemshop.com.br/en/docs/developer-tools/nuvemshop-api)
- [Nimbus Library Documentation](https://dev.nuvemshop.com.br/en/docs/developer-tools/nimbus)
- [Nexo Library Documentation](https://dev.nuvemshop.com.br/en/docs/developer-tools/nexo)

## Template structure

The project is organized into two main directories: `frontend` and `nube-sdk-carousel`.
Inside the `frontend` directory, you will find the visual layer of your app (admin panel).
Inside the `nube-sdk-carousel` directory, you will find the NubeSDK widget implementation for TiendaNube storefronts.

## Clone this repository

```bash
git clone --recurse-submodules https://github.com/TiendaNube/tiendanube-app-native-template-node.git
```

## Installing template dependencies

```bash
yarn setup:frontend
```

---

## 🏪 TESTING EN TIENDA NUBE REAL

### Para probar el carousel en una tienda real de TiendaNube:

#### 1. **Configuración rápida**
```bash
yarn setup:tiendanube
# Te pedirá:
# - Client ID de TiendaNube Partners
# - Client Secret  
# - Email del desarrollador
# - URL del backend deployado
```

#### 2. **Build para producción**
```bash
yarn build:production
yarn verify  # Verificar antes de deployar
```

#### 3. **URLs necesarias para TiendaNube Partners:**
```
URL de instalación: https://tu-backend.vercel.app/auth/install
URL del panel admin: https://tu-frontend.vercel.app/
Permisos: read_products, read_store
```

#### 4. **Integración en plantilla TiendaNube:**
```html
<script>
  window.BrainDWConfig = {
    storeId: "{{ store.id }}",
    hash: "pruebaio_produccion_hbywz",
    branchOffice: "1", 
    whitelabel: false,
    email: "{{ store.email }}"
  };
</script>
<script src="https://tu-cdn.com/main.min.js"></script>

<div id="braindw-carousel-container"></div>
```

### 📖 **Guía Completa:**
- [**TIENDANUBE_TESTING.md**](TIENDANUBE_TESTING.md) - Paso a paso completo para testing en tienda real
- [**DEVELOPMENT.md**](DEVELOPMENT.md) - Setup de desarrollo local
- [**DEPLOYMENT.md**](DEPLOYMENT.md) - Deploy para producción

### 🧪 **URLs de testing local:**
```
Panel Admin: http://localhost:5173/
Widget Test: http://localhost:8080/?store_id=123&hash=pruebaio_produccion_hbywz  
```

---

## Installing template dependencies

Installing the App dependencies:

```bash
yarn setup:frontend
```

## Running the App

Before proceeding with running the app, read the [README.md](https://github.com/TiendaNube/tiendanube-app-native-template-react/blob/main/README.md) in the frontend directory to understand more about the project's details and organization.

```bash
yarn start:frontend
```

By default the application will run on the port `http://localhost:5173` but this can be easily changed by passing the port parameter to the above command.

```bash
yarn start:frontend --port 3000
```

## Licença

This repository is available as open-source under the terms of the MIT License. Be sure to review and comply with the license guidelines when using this code.
