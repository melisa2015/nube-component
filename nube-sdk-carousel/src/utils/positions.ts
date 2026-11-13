// utils/positions.ts

export const POSICIONES_INFO = [
  "topleftinf",
  "toprightinf",
  "topcenterinf",
  "bottomleftinf",
  "bottomrightinf",
  "bottomcenterinf"
] as const;

export function isInfoPosition(pos?: string) {
  return !!pos && POSICIONES_INFO.includes(pos as typeof POSICIONES_INFO[number]);
}

const POSITIONS = {
  topright: { top: "0", right: "0" },
  toprightinf: { top: "0", right: "0" },

  topleft: { top: "0", left: "0" },
  topleftinf: { top: "0", left: "0" },

  topcenter: {
    top: "0",
    left: "50%",
    transform: "translate(-50%,0)"
  },
  topcenterinf: {
    top: "0",
    left: "50%",
    transform: "translate(-50%,0)"
  },

  bottomright: { bottom: "0", right: "0" },
  bottomrightinf: { bottom: "0", right: "0" },

  bottomleft: { bottom: "0", left: "0" },
  bottomleftinf: { bottom: "0", left: "0" },

  bottomcenter: {
    bottom: "0",
    left: "50%",
    transform: "translate(-50%,0)"
  },
  bottomcenterinf: {
    bottom: "0",
    left: "50%",
    transform: "translate(-50%,0)"
  }
} as const;

export function getValoresPosicion(pos?: string) {
  return pos ? POSITIONS[pos as keyof typeof POSITIONS] ?? {} : {};
}