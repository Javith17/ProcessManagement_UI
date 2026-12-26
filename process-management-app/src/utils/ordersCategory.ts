import { createFinanceCategory } from '../slices/financeSlice';
import { ORDERS_CATEGORY_NAME } from '../constants';

export const findOrdersCategory = (list: any[]) =>
  (list || []).find((c: any) => c.category_name?.trim().toLowerCase() === ORDERS_CATEGORY_NAME.toLowerCase());

export const isOrdersCategoryRow = (row: any) =>
  row?.category_name?.trim().toLowerCase() === ORDERS_CATEGORY_NAME.toLowerCase();

export const ensureOrdersCategory = (dispatch: any, categoriesList: any[], onCreated?: () => void) => {
  if (findOrdersCategory(categoriesList)) return;
  dispatch(createFinanceCategory({ category_name: ORDERS_CATEGORY_NAME, type: 'Both' })).unwrap()
    .then(() => { onCreated && onCreated() })
    .catch(() => {});
};
