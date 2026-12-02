export const DEFAULT_QUEST_PAGE_SIZE = 4;

export interface PaginatedCoursesResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  isPaginated: boolean;
}

export function paginateQuestCourses<T>(
  courses: T[],
  options: {
    page: number;
    pageSize?: number;
    hasActiveFilter: boolean;
  },
): PaginatedCoursesResult<T> {
  const pageSize = Math.max(1, options.pageSize ?? DEFAULT_QUEST_PAGE_SIZE);
  const totalItems = courses.length;

  if (options.hasActiveFilter) {
    return {
      items: courses,
      page: 1,
      pageSize: totalItems || pageSize,
      totalItems,
      totalPages: 1,
      startIndex: totalItems > 0 ? 1 : 0,
      endIndex: totalItems,
      isPaginated: false,
    };
  }

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, Math.floor(options.page)), totalPages);
  const offset = (safePage - 1) * pageSize;
  const items = courses.slice(offset, offset + pageSize);

  return {
    items,
    page: safePage,
    pageSize,
    totalItems,
    totalPages,
    startIndex: totalItems > 0 ? offset + 1 : 0,
    endIndex: offset + items.length,
    isPaginated: totalItems > pageSize,
  };
}
