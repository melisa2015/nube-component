import type { IStrategyContext } from "../services/ContextBuilder";

export function applyDebugHardcodes(data: IStrategyContext): IStrategyContext {
  const result: IStrategyContext = { ...data };

  /*
  const categoryMap: Record<string, string> = {
    '35370955': '29810780', //PORTATILES
    '33097892': '21976403', //INFORMATICA
    '33744503': '21976403', //TELEFONOS
    '33700956': '21976403', //TELEVISORES
    '33097886': '29810780' //GAMING
  };

  const productMap: Record<string, string> = {
    '309187268': '204998241', //SMART OLED TV SAMSUNG 77"
    '292187457': '212152827', //SMART QLED TV SAMSUNG 65"
    '282325929': '212452709', //SMART LED NANO CELL TV LG 86"
    '282510652': '257732222', //SMART LED TV HISENSE 43" 
    '295997843': '199278135', //TECLADO GAMER XTECH REVENGER XTK-520S
    '295997633': '199296835', //MOUSE NOGANET ST-068
  };
      
  const termMap: Record<string, string> = {
    'smart': 'camisa',
    'teclados': 'jean'
  };
  */

  const categoryMap: Record<string, string> = {
    '35370955': '29810780', //PORTATILES
    '33097892': '21976403', //INFORMATICA
    '33744503': '21976403', //TELEFONOS
    '33700956': '21976403', //TELEVISORES
    '33097886': '29810780' //GAMING
  };

  const productMap: Record<string, string> = {
    '386715050': '249445',
    '386714929': '249447',
    '386714805': '250895',
    '386798088': '250953',
    '386798010': '250955',
    '386797931': '244606'
  };
      
  const termMap: Record<string, string> = {
    'remera': 'camisas',
    'televisor': 'televisor'
  };

  // HOME
  if (data.lastCategory) {
    result.lastCategory = categoryMap[data.lastCategory] || data.lastCategory;
  }

  if (data.lastProducts?.length) {
    result.lastProducts = data.lastProducts.map(p => productMap[p] || p);
  }

  if (data.cartProducts?.length) {
    result.cartProducts = data.cartProducts.map(p => productMap[p] || p);
  }

  if(data.searchTerm?.length) {
    result.searchTerm =  termMap[data.searchTerm] || data.searchTerm;
  }

  if (data.searchTerm?.length) {
    const term = data.searchTerm.toLowerCase();

    const match = Object.keys(termMap).find(key => term.includes(key));
    if (match) {
      result.searchTerm = termMap[match];
    }
  }

  // PRODUCT
  if (data.productId) {
    result.productId = productMap[data.productId] || data.productId;
  }

  if (data.categoryId) {
    result.categoryId = categoryMap[data.categoryId] || data.categoryId;
  }

  if (data.subcategoryId) {
    result.subcategoryId = categoryMap[data.subcategoryId] || data.subcategoryId;
  }

  if (data.allCategories?.length) {
    result.allCategories = data.allCategories.map(c => categoryMap[c] || c);
  }

  return result;
}
