/**
 * Fixture de banners para desarrollo/QA.
 *
 * Los datos de abajo se conservan sin cambios: productos, imágenes, URLs,
 * countdown, slot, IDs y contenido. Lo único que se movió es la decisión de
 * *cuándo* se usan: antes era el literal `bannerMock.useMock = true` (que
 * además mataba el fetch real incluso en QA) y ahora la toma
 * `isMockEnabled()`, resuelto desde `?vrein_mock` en `debug/debugOverrides.ts`.
 *
 *   ?vrein_desarrollo=1                    -> mock activo (default, comportamiento previo)
 *   ?vrein_desarrollo=1&vrein_mock=0       -> API real
 *   debug inactivo                  -> API real (el plugin no corre)
 */
export const mockBannerResponse = [
  {
    Type: "images",
    Section: "BDW-HOME-IMAGES-1",
    Title: "Slide de Zapatillas Nike",
    Link: "",
    Images: [
      {
        Link: "",
        UrlMobile:
          "https://storage.cdn.braindw.com/images/2024/02/07/uploads/smartimages/638428914550433406_mobile.jpg",
        UrlDesktop:
          "https://storage.cdn.braindw.com/images/2024/02/07/uploads/smartimages/638428914541981659_main.jpg"
      },
      {
        Link: "",
        UrlMobile:
          "https://storage.cdn.braindw.com/pruebaio_produccion_hbywz/images/2024/02/11/uploads/smartimages/638432541268106331_mobile.jpg",
        UrlDesktop:
          "https://storage.cdn.braindw.com/pruebaio_produccion_hbywz/images/2024/02/11/uploads/smartimages/638432541259407513_main.jpg"
      }
    ],
    SmartCountdown: {
      DateStart: new Date().toISOString(),
      DateEnd: new Date(Date.now() + 0.25 * 60 * 1000).toISOString(),
      FontSizeDesktop: 12,
      FontSizeMobile: 9,
      PositionDesktop: "1.3",
      PositionMobile: "2.2",
      FontColor: "#dd3838",
      Enabled: true,
      TimeZoneOffset: -3
    }
  }
];

export const bannerSettings = {
  home: [
    {
      store_id: 5971871,
      strategy_type: "home",
      hash: "pruebaio_produccion_hbywz",
      enabled: true,
      id: 1,
      banners: [
        {
          banner_number: "1",
          banner_id: "BDW-HOME-IMAGES-1",
          slot: "before_footer"
        }
      ]
    }
  ],
  product: [],
  category: [],
  search: []
};