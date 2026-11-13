# Build en dos etapas: node compila el SPA, nginx sirve los estáticos — imagen final
# liviana, sin el toolchain de Node adentro.
#
# VITE_API_BASE_URL y VITE_CLIENT_ID se hornean en el bundle EN TIEMPO DE BUILD (Vite los
# reemplaza como texto plano en el JS, no existen en runtime) — si cambian, hay que
# reconstruir la imagen, no alcanza con reiniciar el contenedor. Pasarlos con --build-arg,
# nunca copiar el .env local a la imagen: acá no debe entrar VITE_DEV_JWT, que es un bypass
# de autenticación real solo para pruebas standalone (ver App.tsx) y jamás debe llegar a
# una imagen que se vaya a desplegar.
# @tiendanube/nexo declara "engines": Node >=16 <=18 — Node 20 falla el install directamente
# (error real, no un warning). No subir esta versión sin confirmar que nexo lo soporta.
FROM node:18-alpine AS build
WORKDIR /app

COPY package.json yarn.lock ./
# Ni --frozen-lockfile ni el chequeo de engines: el yarn.lock de este repo quedó
# desincronizado de package.json en algún punto (ver diff de la sesión que lo encontró), y
# yarn classic (1.x, el que trae esta imagen) no cumple el "engines.yarn >=3.4.1" que pide
# nexo aunque funcione bien en la práctica. Corregir el lockfile en sí queda aparte, revisado
# por una persona — esto no lo toca, solo no bloquea el build por esas dos cosas.
RUN yarn install --ignore-engines

COPY . .

ARG VITE_API_BASE_URL
ARG VITE_CLIENT_ID
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_CLIENT_ID=${VITE_CLIENT_ID}

RUN yarn build

FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
