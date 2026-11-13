import { Fragment, Text } from "@tiendanube/nube-sdk-jsx";
import { styled } from "@tiendanube/nube-sdk-ui";
import { NubeComponent } from "@tiendanube/nube-sdk-types";

interface Props {
  id: string;
  key: string;
  children: NubeComponent;
}

const DebugBadge = styled(Text)`
  id: DebugBadge;
  display: inline-block;
  background: #ff5722;
  color: #ffffff;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 11px;
  margin-bottom: 4px;
`;

/**
 * Badge fijo (sin hover) con el sectionId, renderizado como hermano —no
 * padre— del carousel/banner/skeleton real. Evita envolver el contenido en
 * un Box extra: ya vimos que el motor de estilos de este Worker rompe el
 * width heredado cuando se agrega un wrapper con position/hover anidado.
 * Usar únicamente en rutas de código ya gateadas por resolveDebugMode.
 */
export function DebugSlotLabel({ id, key, children }: Props) {
  return (
    <Fragment>
      <DebugBadge>{id}</DebugBadge>
      {children}
    </Fragment>
  );
}
