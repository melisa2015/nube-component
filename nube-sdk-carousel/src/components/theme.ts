const cssVar = (name: string, fallback: string) =>
  `var(${name}, ${fallback})`;

const calc = (expr: string) => `calc(${expr})`;

export const themeCustom = {
  colors: {
    mainBackground: "var(--main-background, #FFFFFF)",
    mainForeground: "var(--main-foreground, #3F3D38)",

    accent: "var(--accent-color, #4FA19E)",

    buttonBackground: "var(--button-background, #C6D51E)",
    buttonForeground: "var(--button-foreground, #333333)",

    labelBackground: "var(--label-background, #4FA19E)",
    labelForeground: "var(--label-foreground, #FFFFFF)",

    labelShippingBackground: "var(--label-shipping-background, #FFFFFF)",
    labelShippingForeground: "var(--label-shipping-foreground, #3F3D38)",

    stock: "var(--stock-color, #D27611)",

    success: "var(--success, #4bb98c)",
    danger: "var(--danger, #dd7774)",
    warning: "var(--warning, #dc8f38)",
  },

  header: {
    background: "var(--header-background, #FFFFFF)",
    foreground: "var(--header-foreground, #3F3D38)",

    badgeBackground: "var(--header-badge-background, #FAFBE9)",
    badgeForeground: "var(--header-badge-foreground, #3F3D38)",

    searchBtnBackground: "var(--header-search-btn-background, #D6D6D6)",
    searchBtnForeground: "var(--header-search-btn-foreground, #3F3D38)",

    desktopUtilitiesBackground:
      "var(--header-desktop-utilities-background, #FAFBE9)",
    desktopUtilitiesForeground:
      "var(--header-desktop-utilities-foreground, #3F3D38)",

    navBackground:
      "var(--header-desktop-nav-background, #FFFFFF)",
    navForeground:
      "var(--header-desktop-nav-foreground, #3F3D38)",

    featuredLink:
      "var(--header-featured-link-foreground, #C6D51E)",
  },

  footer: {
    background: "var(--footer-background, #3F3D38)",
    foreground: "var(--footer-foreground, #FFFFFF)",
  },

  adbar: {
    primaryBackground:
      "var(--primary-adbar-background, #3F3D38)",
    primaryForeground:
      "var(--primary-adbar-foreground, #FFFFFF)",

    secondaryBackground:
      "var(--secondary-adbar-background, #C6D51E)",
    secondaryForeground:
      "var(--secondary-adbar-foreground, #3F3D38)",
  },

  typography: {
    bodyFont: "var(--body-font, 'Instrument Sans', sans-serif)",
    headingFont: "var(--heading-font, 'Instrument Sans', sans-serif)",

    base: "var(--font-base, 16px)",
    small: "var(--font-small, 12px)",
    medium: "var(--font-medium, 14px)",
    big: "var(--font-big, 16px)",

    h1: "var(--h1, 48px)",
    h2: "var(--h2, 40px)",
    h3: "var(--h3, 33px)",
    h4: "var(--h4, 28px)",
    h5: "var(--h5, 23px)",
    h6: "var(--h6, 19px)",
  },

  spacing: {
    //base: "var(--spacing-base, 16px)",
    half: "var(--spacing-half, 8px)",
    quarter: "var(--spacing-quarter, 4px)",

    base: cssVar("--spacing-base", "16px"),
    gutter: cssVar("--gutter", cssVar("--spacing-base", "16px")),
    gutterContainer: cssVar("--gutter-container", "var(--gutter)"),
    gutterContainerMd: calc("var(--gutter) * 2"),
    gutterNegative: calc("var(--gutter) * -1"),
    gutterHalf: calc("var(--gutter) / 2"),
    gutterDouble: calc("var(--gutter) * 2"),

    s1: "var(--spacing-1, 4px)",
    s2: "var(--spacing-2, 8px)",
    s3: "var(--spacing-3, 16px)",
    s4: "var(--spacing-4, 24px)",
    s5: "var(--spacing-5, 48px)",
  },

  radius: {
    base: "var(--border-radius, 8px)",
    medium: "var(--border-radius-medium, 6px)",
    small: "var(--border-radius-small, 4px)",
    smallest: "var(--border-radius-smallest, 2px)",
    full: "var(--border-radius-full, 100%)",
  },

  transitions: {
    fast: "var(--transition-fast, all 0.05s ease)",
    normal: "var(--transition-normal, all 0.3s ease)",
    slow: "var(--transition-slow, all 1s ease)",
  },
};