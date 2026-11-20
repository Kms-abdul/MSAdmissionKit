
export interface PageInfo {
  id: number;
  title: string;
  category?: string;
  imageUrl: string;
  contentUrl?: string;
}

export enum NavigationDirection {
  PREV = -1,
  NEXT = 1
}