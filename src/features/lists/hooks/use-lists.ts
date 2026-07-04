import { getLists } from "../data";

export function useLists() {
  return { lists: getLists() };
}
