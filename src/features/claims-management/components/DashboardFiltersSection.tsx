import React from 'react';
import {
  DashboardFilters,
  ActiveFilters,
  TableOptions,
} from '@/widgets/claims-dashboard';
import { useClaimsDashboardStore } from '@/shared/store/claimsDashboardStore';
import { DashboardFiltersSectionProps } from '../types';

export const DashboardFiltersSection = ({
  availableStatuses,
  selectedStatuses,
  setSelectedStatuses,
  sortOption,
  setSortOption,
}: DashboardFiltersSectionProps) => {
  const {
    viewMode,
    columnVisibility,
    updateColumnVisibility,
    resetColumnVisibility,
  } = useClaimsDashboardStore();

  return (
    <>
      {/* Advanced Table Features */}
      {viewMode === 'table' && (
        <TableOptions
          columnVisibility={columnVisibility}
          onColumnVisibilityChange={updateColumnVisibility}
          onResetColumns={resetColumnVisibility}
        />
      )}

      <DashboardFilters
        availableStatuses={availableStatuses}
        selectedStatuses={selectedStatuses}
        onStatusChange={setSelectedStatuses}
        sortOption={sortOption}
        onSortChange={setSortOption}
      />

      <ActiveFilters
        selectedStatuses={selectedStatuses}
        onStatusRemove={(status) =>
          setSelectedStatuses(selectedStatuses.filter((s) => s !== status))
        }
        onClearAll={() => setSelectedStatuses([])}
      />
    </>
  );
};
