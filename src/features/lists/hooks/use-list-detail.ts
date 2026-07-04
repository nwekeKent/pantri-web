import { getListDetail } from "../data";

export function useListDetail(listId: string) {
  return { list: getListDetail(listId) };
}
