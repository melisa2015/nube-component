---
name: sync-mirror-repo
description: Sincroniza commits de render-proyecto-frontend al repo espejo ../../vrein-componentes-all/vrein-components/vrein-components usando git format-patch + git am --3way --ignore-date, conservando autor y mensaje, fechando con la hora actual, limpiando el parche temporal y sin hacer git push. Usar cuando el usuario pida sincronizar, replicar, copiar o "espejar" commits hacia vrein-components.
---

# Sincronización al repo espejo (vrein-components)

- Origen: raíz de este repo (`render-proyecto-frontend`).
- Destino: `../../vrein-componentes-all/vrein-components/vrein-components` (repo git independiente).

## Reglas duras

1. NUNCA ejecutar `git push`, ni en el origen ni en el destino. El usuario publica manualmente.
2. NUNCA reescribir autor ni mensaje del commit: `git format-patch` + `git am` los preservan.
3. La fecha del commit debe ser la actual: se logra con `--ignore-date` (descarta la fecha del parche y usa la hora actual).
4. El parche temporal (`.sync_tmp.patch`) se elimina SIEMPRE, incluso si algo falla.
5. No tocar el repo destino si tiene cambios sin commitear.

## Procedimiento

### 1. Resolver rutas y verificar estado limpio

```bash
DEST="$(cd ../../vrein-componentes-all/vrein-components/vrein-components && pwd)"
SRC="$(pwd)"
git status -s
git -C "$DEST" status -s
```

Si `git -C "$DEST" status -s` devuelve algo, detente e informa al usuario antes de continuar.

### 2. Seleccionar commits

Por defecto el último commit (`HEAD`). Si el usuario indica `N`, usa los últimos `N`:

```bash
git log -n N --oneline
```

### 3. Exportar el parche

```bash
git format-patch -1 HEAD --stdout > .sync_tmp.patch
```

Para varios commits usa `-N` (por ejemplo `-3`) en lugar de `-1`.

### 4. Validar sin modificar el destino

```bash
git -C "$DEST" apply --check "$SRC/.sync_tmp.patch"
```

### 5. Aplicar con autor y mensaje originales, fecha actual

```bash
git -C "$DEST" am --3way --ignore-date "$SRC/.sync_tmp.patch"
```

`--3way` resuelve automáticamente diferencias de contexto cuando los blobs del parche existen en el destino. Si falla porque los objetos no existen, cae al punto 7.

### 6. Limpiar el parche temporal

```bash
rm -f "$SRC/.sync_tmp.patch"
```

### 7. Si hay conflictos o estructura distinta

```bash
git -C "$DEST" am --abort
rm -f "$SRC/.sync_tmp.patch"
```

Luego aplica los cambios archivo por archivo respetando la estructura del destino y crea el commit con el mismo mensaje y la fecha actual:

```bash
git -C "$DEST" add -A
GIT_COMMITTER_DATE="$(date)" git -C "$DEST" commit --date="$(date)" -m "<mismo mensaje del commit original>"
```

### 8. Confirmar

```bash
git -C "$DEST" log -n 2 --format="%h | %ad | %an <%ae> | %s" --date=iso
```

Verifica que el autor coincide con el del commit original y que la fecha es la actual:

```bash
git log -1 --format="%an <%ae>"
```

## Errores comunes

- `error: cannot be applied`: el destino cambió de estructura. Ve al punto 7.
- `fatal: previous rebase directory ... still exists`: ejecuta `git -C "$DEST" am --abort` antes de reintentar.
- Si el parche se aplicó pero quedó `.sync_tmp.patch` en disco, bórralo a mano: nunca debe quedar en el repo.
