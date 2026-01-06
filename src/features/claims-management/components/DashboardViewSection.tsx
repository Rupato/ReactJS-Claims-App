import React from 'react';
import { TableView, CardsView } from '@/widgets/claims-dashboard';
import { useClaimsDashboardStore } from '@/shared/store/claimsDashboardStore';
import { getStatusColorClasses } from '@/shared/utils/status';
import { DashboardViewSectionProps } from '../types';

export const DashboardViewSection = ({
  formattedClaims,
  hasActiveFilters,
  tableProps,
  cardsProps,
  onTableColumnSort,
  onItemSelect,
  onLoadOlder,
  onLoadMore,
  containerRef,
  rowRefs,
}: DashboardViewSectionProps) => {
  const { viewMode } = useClaimsDashboardStore();

  const rowHeight = hasActiveFilters ? 48 : 56;

  // Common props for both views
  const commonViewProps = {
    formattedClaims,
    onItemSelect,
    onLoadOlder,
    onLoadMore,
  };

  return (
    <>
      {/* Conditional View Rendering */}
      {viewMode === 'table' ? (
        <TableView
          {...commonViewProps}
          startIndex={tableProps.startIndex}
          endIndex={tableProps.endIndex}
          rowHeight={rowHeight}
          onScroll={tableProps.handleScroll}
          onKeyDown={tableProps.handleKeyDown}
          onColumnSort={onTableColumnSort}
          getStatusColorClasses={getStatusColorClasses}
          containerRef={containerRef}
          rowRefs={rowRefs}
        />
      ) : (
        <CardsView
          {...commonViewProps}
          cardStartIndex={cardsProps.cardStartIndex}
          cardEndIndex={cardsProps.cardEndIndex}
          cardsPerRow={cardsProps.cardsPerRow}
          onScroll={cardsProps.handleCardsScroll}
          onKeyDown={cardsProps.handleCardKeyDown}
          viewMode={viewMode}
          hasActiveFilters={hasActiveFilters}
          selectedCardIndex={cardsProps.selectedCardIndex}
        />
      )}
    </>
  );
};
