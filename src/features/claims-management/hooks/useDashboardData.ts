import { useMemo } from 'react';
import { FormattedClaim, SortOption } from '@/shared/ui/types';
import {
  formatCurrency,
  formatIncidentDate,
  formatCreatedDate,
} from '@/shared/utils/formatters';
import { sortClaims } from '@/shared/utils/sorting';
import { ROW_HEIGHT } from '@/shared/virtualization';
import { useSearch } from '@/shared/hooks/useSearch';

interface UseDashboardDataProps {
  claims: FormattedClaim[];
  searchTerm: string;
  selectedStatuses: string[];
  sortOption: SortOption;
  tableSort?: SortOption;
}

export const useDashboardData = ({
  claims,
  searchTerm,
  selectedStatuses,
  sortOption,
  tableSort,
}: UseDashboardDataProps) => {
  // Derived data
  const availableStatuses = useMemo(() => {
    const statusSet = new Set(
      claims.map((claim: FormattedClaim) => claim.status)
    );
    return Array.from(statusSet).sort() as string[];
  }, [claims]);

  const statusFilteredClaims = useMemo(() => {
    if (selectedStatuses.length === 0) return claims;
    return claims.filter((claim: FormattedClaim) =>
      selectedStatuses.includes(claim.status)
    );
  }, [claims, selectedStatuses]);

  const sortedClaims = useMemo(() => {
    const activeSort = tableSort || sortOption;
    return sortClaims(statusFilteredClaims, activeSort);
  }, [statusFilteredClaims, sortOption, tableSort]);

  const { filteredClaims, isSearching } = useSearch(sortedClaims, searchTerm);

  const hasActiveFilters = selectedStatuses.length > 0 || !!searchTerm;
  const rowHeight = hasActiveFilters ? 48 : ROW_HEIGHT;

  const formattedClaims: FormattedClaim[] = useMemo(() => {
    return filteredClaims.map((claim) => ({
      ...claim,
      formattedClaimAmount: formatCurrency(claim.amount),
      formattedProcessingFee: formatCurrency(claim.processingFee),
      formattedTotalAmount: formatCurrency(
        (parseFloat(claim.amount) + parseFloat(claim.processingFee)).toString()
      ),
      formattedIncidentDate: formatIncidentDate(claim.incidentDate),
      formattedCreatedDate: formatCreatedDate(claim.createdAt),
    }));
  }, [filteredClaims]);

  return {
    availableStatuses,
    formattedClaims,
    isSearching,
    hasActiveFilters,
    rowHeight,
  };
};
