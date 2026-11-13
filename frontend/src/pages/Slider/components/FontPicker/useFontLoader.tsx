import WebFont from "webfontloader";
import { useEffect } from "react";

const loaded = new Set<string>();

export function useFontLoader(font: string) {
  useEffect(() => {
    if (loaded.has(font)) return;

    WebFont.load({
      google: {
        families: [`${font}:300,400,500,600,700`],
      },
    });

    loaded.add(font);
  }, [font]);
}