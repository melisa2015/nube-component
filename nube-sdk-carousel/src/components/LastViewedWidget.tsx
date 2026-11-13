import type { NubeSDK, ProductDetails } from '@tiendanube/nube-sdk-types';
import { Box, Button, Icon, Image } from '@tiendanube/nube-sdk-jsx';
import { StyleSheet, theme } from '@tiendanube/nube-sdk-ui';
import { LinkCard } from './Card';

const PAGE_SIZE = 5;
const ITEM_HEIGHT = 68;

const PanelHeight = `${PAGE_SIZE * ITEM_HEIGHT}px`;

const styles = StyleSheet.create({
  /*
   * Contenedor general.
   *
   * El slot edge_right_center ya se encarga de posicionarlo
   * contra el borde derecho y centrado verticalmente.
   */
  wrapper: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },

  /*
   * Panel que contiene los productos.
   *
   * En Sporting es bastante angosto porque inicialmente
   * muestra solamente thumbnails.
   *
   * Por ahora usamos textos.
   */
  panel: {
    width: '90px',
    height: PanelHeight,
    backgroundColor: theme.color.main.background,
    borderRadius: '0 0 0 0',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.16)',
    overflow: 'hidden',

    position: 'relative',
    zIndex: '1',
    display: 'flex',
    flexDirection: 'column'
  },

  /*
   * Contenedor del carrusel.
   *
   * Es `relative` para que las flechas (absolutas)
   * se posicionen respecto de este.
   */
  carousel: {
    width: '90px',
    height: PanelHeight,

    /*
     * El botón verde se superpone unos píxeles
     * sobre el carrusel.
     */
    marginLeft: '-7px',

    position: 'relative',
  },

  /*
   * Cada producto.
   */
  item: {
    width: '100%',
    height: `${ITEM_HEIGHT}px`,
    overflow: 'hidden',

    backgroundColor: theme.color.main.background,

    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',

    borderBottom: `1px solid ${theme.border.color}`,
  },

  /*
   * Evita que quede una línea abajo del último elemento.
   */
  itemLast: {
    borderBottom: 'none',
  },

  /*
   * Flechas del carrusel vertical.
   *
   * Son absolutas para no ocupar espacio dentro
   * del contenedor.
   */
  arrowUp: {
    position: 'absolute',
    top: '-9px',
    left: '0',
    right: '0',
    margin: '0 auto',

    width: '24px',
    minWidth: '24px',
    height: '24px',

    padding: '0',

    backgroundColor: theme.button.background,
    color: theme.button.foreground,

    border: 'none',
    borderRadius: '50%',

    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.18)',

    /*
     * La flecha queda delante del panel.
     */
    zIndex: '3',

    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',

    fontSize: '10px',
    lineHeight: '1',
    fontWeight: 'bold',
  },

  arrowDown: {
    position: 'absolute',
    bottom: '-9px',
    left: '0',
    right: '0',
    margin: '0 auto',

    width: '24px',
    minWidth: '24px',
    height: '24px',

    padding: '0',

    backgroundColor: theme.button.background,
    color: theme.button.foreground,

    border: 'none',
    borderRadius: '50%',

    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.18)',

    zIndex: '3',

    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',

    fontSize: '10px',
    lineHeight: '1',
    fontWeight: 'bold',
  },

  /*
   * El tab verde de Sporting.
   */
  trigger: {
    width: '36px',
    minWidth: '36px',
    height: PanelHeight,

    padding: '0',

    backgroundColor: theme.button.background,
    color: theme.button.foreground,

    border: 'none',
    borderRadius: '4px 0 0 4px',

    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.18)',

    /*
     * Hace que el texto quede vertical.
     */
    writingMode: 'vertical-rl',
    transform: 'rotate(180deg)',

    /*
     * Importante: el botón queda delante
     * del panel.
     */
    position: 'relative',
    zIndex: '2',

    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',

    fontSize: '13px',
    fontWeight: 'bold',
  },

  /*
   * Contenedor del texto + icono dentro del botón.
   * El writingMode/rotate ya lo aplica el botón;
   * aquí solo mantenemos icono y texto juntos.
   */
  triggerTitle: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '2px',
  },
});


interface LastViewedWidgetProps {
  title: string;
  products: Array<ProductDetails>;
  isOpen: boolean;
  toggle: () => void;
  page: number;
  onPageChange: (page: number) => void;
  nube: NubeSDK;
}

export function LastViewedWidget({
  title,
  products,
  isOpen,
  toggle,
  page,
  onPageChange,
  nube,
}: LastViewedWidgetProps) {
  const visibleProducts = products ?? [];

  const pageCount = Math.max(1, Math.ceil(visibleProducts.length / PAGE_SIZE));
  const currentPage = Math.min(Math.max(page, 0), pageCount - 1);
  const pageProducts = visibleProducts.slice(
    currentPage * PAGE_SIZE,
    (currentPage + 1) * PAGE_SIZE
  );

  const displayTitle = title || 'Últimos vistos';

  return (
    <Box style={styles.wrapper}>

      {/*
       * El botón va PRIMERO.
       *
       * Esto es intencional:
       *
       * Sporting:
       *
       *   [ BOTÓN ][ PANEL ]
       *
       * y el botón queda ligeramente
       * superpuesto sobre el panel.
       */}
      <Button
        variant="primary"
        onClick={toggle}
        style={styles.trigger}
      >
        <Box style={styles.triggerTitle}>
          {displayTitle}
          <Icon name="chevron-right" size="13px" />
        </Box>
      </Button>

      {/*
       * Panel solamente cuando está abierto.
       */}
      {isOpen ? (
        <Box style={styles.carousel}>

          {/*
           * Flechas del carrusel vertical.
           */}
          <Box>
            <Button
              variant="primary"
              onClick={() =>
                onPageChange((currentPage - 1 + pageCount) % pageCount)
              }
              ariaLabel="Ver anteriores"
              style={styles.arrowUp}
            >
              ▲
            </Button>

            <Button
              variant="primary"
              onClick={() => onPageChange((currentPage + 1) % pageCount)}
              ariaLabel="Ver siguientes"
              style={styles.arrowDown}
            >
              ▼
            </Button>
          </Box>

          <Box style={styles.panel}>

            {(pageProducts).map((product, index) => (
              <Box
                key={product.id}
                style={{
                  ...styles.item,
                  ...(index === pageProducts.length - 1 ? styles.itemLast : {}),
                }}
              >
                <LinkCard
                  id={`container-card-${product.id}`}
                  key={`card-${product.id}`}
                  href={`${nube.getState().location.url}?productId=${product.id}&type=bdw`}
                  variant="transparent"
                  style={{ textDecoration: "none", height: "100%" }}
                >
                  <Image
                    src={product.images?.[0]?.src}
                    alt={product.name?.es ?? product.name?.en ?? ""}
                    width="100%"
                    height="100%"
                    style={{ objectFit: "cover" }}
                  />
                </LinkCard>
              </Box>
            ))}

          </Box>
        </Box>
      ) : <></>}

    </Box>
  );
}


