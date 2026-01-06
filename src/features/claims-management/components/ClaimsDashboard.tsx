import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { SortOption } from '@/shared/ui/types';
import { ErrorFallback } from '@/shared/ui/ErrorFallback';
import { ClaimDetailsModal } from './ClaimDetailsModal';
import { useClaimsWorker } from '@/features/claims-management/hooks/useClaimsWorker';
import { useDashboardData } from '../hooks/useDashboardData';
import { useDashboardEvents } from '../hooks/useDashboardEvents';
import { useDashboardEffects } from '../hooks/useDashboardEffects';
import { DashboardHeader } from '@/widgets/claims-dashboard';
import { useClaimsDashboardStore } from '@/shared/store/claimsDashboardStore';
import { DashboardFiltersSection } from './DashboardFiltersSection';
import { DashboardViewSection } from './DashboardViewSection';
import {
  useUrlStringState,
  useUrlArrayState,
  useUrlTypedState,
} from '@/shared/hooks/useUrlState';
import { useTableVirtualization } from '@/shared/hooks/useTableVirtualization';
import { useCardsVirtualization } from '@/shared/hooks/useCardsVirtualization';

const ClaimsDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // URL state management
  const [searchTerm, setSearchTerm] = useUrlStringState('search');
  const [selectedStatuses, setSelectedStatuses] = useUrlArrayState(
    'status',
    []
  );
  const [sortOption, setSortOption] = useUrlTypedState<SortOption>(
    'sort',
    'created-newest'
  );

  // Zustand store
  const { viewMode, columnVisibility, tableSort } = useClaimsDashboardStore();

  // Data fetching
  const {
    claims,
    error: workerError,
    loadedChunks,
    loadChunkForRange,
    switchToLoadedChunk,
    refreshData,
  } = useClaimsWorker();

  // Check for refresh signal from navigation
  const shouldRefresh = location.state?.shouldRefresh;
  React.useEffect(() => {
    if (shouldRefresh) {
      refreshData();
      window.history.replaceState({}, '', location.pathname);
    }
  }, [shouldRefresh, refreshData, location.pathname]);

  // Data processing hook
  const {
    availableStatuses,
    formattedClaims,
    isSearching,
    hasActiveFilters,
    rowHeight,
  } = useDashboardData({
    claims,
    searchTerm,
    selectedStatuses,
    sortOption,
    tableSort,
  });

  // Virtualization
  const { startIndex, endIndex, handleScroll } = useTableVirtualization(
    formattedClaims.length,
    rowHeight
  );
  const { cardStartIndex, cardEndIndex, handleCardsScroll, cardsPerRow } =
    useCardsVirtualization(formattedClaims.length, viewMode);

  // Events and interactions
  const {
    selectedCardIndex,
    containerRef,
    rowRefs,
    handleTableColumnSort,
    handleKeyDown,
    handleCardKeyDown,
    handleRowSelect,
    handleLoadOlder,
    handleLoadMore,
  } = useDashboardEvents({
    formattedClaims,
    startIndex,
    endIndex,
    rowHeight,
    cardStartIndex,
    cardEndIndex,
    cardsPerRow,
    loadedChunks,
    loadChunkForRange,
    switchToLoadedChunk,
    viewMode,
  });

  // Effects and side effects
  useDashboardEffects({
    columnVisibility,
    tableSort,
    refreshData,
    shouldRefresh,
  });

  // Navigation handler
  const handleCreateClick = () => navigate('/create');

  // Error handling
  if (workerError) {
    return (
      <ErrorFallback
        error={workerError}
        onRetry={() => window.location.reload()}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-white shadow rounded-lg">
          <DashboardHeader
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            isSearching={isSearching}
            onCreateClick={handleCreateClick}
          />

          <DashboardFiltersSection
            availableStatuses={availableStatuses}
            selectedStatuses={selectedStatuses}
            setSelectedStatuses={setSelectedStatuses}
            sortOption={sortOption}
            setSortOption={setSortOption}
          />

          <DashboardViewSection
            formattedClaims={formattedClaims}
            hasActiveFilters={hasActiveFilters}
            tableProps={{
              startIndex,
              endIndex,
              handleScroll,
              handleKeyDown,
            }}
            cardsProps={{
              cardStartIndex,
              cardEndIndex,
              handleCardsScroll,
              handleCardKeyDown,
              cardsPerRow,
              selectedCardIndex,
            }}
            onTableColumnSort={handleTableColumnSort}
            onItemSelect={handleRowSelect}
            onLoadOlder={handleLoadOlder}
            onLoadMore={handleLoadMore}
            containerRef={containerRef}
            rowRefs={rowRefs}
          />
        </div>
      </div>

      <ClaimDetailsModal />
    </div>
  );
};

export default ClaimsDashboard;
