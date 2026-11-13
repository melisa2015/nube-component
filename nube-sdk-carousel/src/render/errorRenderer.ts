import { box, text } from "@tiendanube/nube-sdk-ui";
import type { NubeSDK } from "@tiendanube/nube-sdk-types";

export function renderError(nube: NubeSDK, errorMessage: string) {
  nube.render(
    "before_footer",
    box({
      style: {
        padding: "20px",
        backgroundColor: "#fee",
        color: "#c00",
        borderRadius: "8px",
        margin: "20px 0"
      },
      children: text({ children: `BrainDW Carousel Error: ${errorMessage}` })
    })
  );
}