import { useContext } from "react";
import { ReadingListContext } from "./ReadingListContext";

export function useReadingList() {
  return useContext(ReadingListContext);
}