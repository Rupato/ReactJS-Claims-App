import React from 'react';
import { FormattedClaim, SortOption } from '@/shared/ui/types';

// View Component Props
export interface CommonViewProps {
  formattedClaims: FormattedClaim[];
  onScroll: (event: React.UIEvent<HTMLDivElement>) => void;
  onKeyDown: (event: React.KeyboardEvent) => void;
  onItemSelect: (claim: FormattedClaim) => void;
  onLoadOlder?: () => void;
  onLoadMore?: () => void;
}

export interface TableViewProps extends CommonViewProps {
  startIndex: number;
  endIndex: number;
  rowHeight: number;
  onColumnSort: (sortOption: SortOption) => void;
  getStatusColorClasses: (status: string) => string;
  containerRef: React.RefObject<HTMLDivElement | null>;
  rowRefs: React.MutableRefObject<(HTMLTableRowElement | null)[]>;
}

export interface CardsViewProps extends CommonViewProps {
  cardStartIndex: number;
  cardEndIndex: number;
  cardsPerRow: number;
  viewMode: 'table' | 'cards';
  hasActiveFilters: boolean;
  selectedCardIndex: number;
}

// Widget Component Props
export interface DashboardFiltersProps {
  availableStatuses: string[];
  selectedStatuses: string[];
  onStatusChange: (statuses: string[]) => void;
  sortOption: SortOption;
  onSortChange: (sort: SortOption) => void;
}

export interface DashboardHeaderProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  isSearching: boolean;
  onCreateClick: () => void;
}

export interface LoadControlsProps {
  onLoadOlder?: () => void;
  onLoadMore?: () => void;
  loadedChunks: { start: number; end: number; data?: unknown }[];
  scrollPosition: { top: number; height: number; scrollHeight: number };
  hasData: boolean;
}

export interface PerformanceInfoProps {
  viewMode: 'table' | 'cards';
  renderedCount: number;
  renderedRangeStart?: number;
  renderedRangeEnd?: number;
}

export interface TableOptionsProps {
  columnVisibility: Record<string, boolean>;
  onColumnVisibilityChange: (column: string, visible: boolean) => void;
  onResetColumns: () => void;
}
