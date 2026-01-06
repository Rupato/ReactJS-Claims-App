import { create } from 'zustand';
import { FormattedClaim, SortOption } from '@/shared/ui/types';

interface ClaimsDashboardState {
  // Search and filters
  searchTerm: string;
  selectedStatuses: string[];
  sortOption: SortOption;
  viewMode: 'table' | 'cards';

  // Table settings
  columnVisibility: Record<string, boolean>;
  tableSort: SortOption | undefined;

  // Keyboard navigation
  selectedIndex: number;

  // Modal
  selectedClaim: FormattedClaim | null;
  isModalOpen: boolean;

  // Actions
  setSearchTerm: (term: string) => void;
  setSelectedStatuses: (statuses: string[]) => void;
  setSortOption: (option: SortOption) => void;
  setViewMode: (mode: 'table' | 'cards') => void;
  setColumnVisibility: (visibility: Record<string, boolean>) => void;
  updateColumnVisibility: (column: string, visible: boolean) => void;
  resetColumnVisibility: () => void;
  setTableSort: (sort: SortOption | undefined) => void;
  setSelectedIndex: (index: number | ((prev: number) => number)) => void;
  setSelectedClaim: (claim: FormattedClaim | null) => void;
  setIsModalOpen: (open: boolean) => void;
  openModal: (claim: FormattedClaim) => void;
  closeModal: () => void;
}

const defaultColumnVisibility = {
  number: true,
  status: true,
  holder: true,
  policyNumber: true,
  amount: true,
  processingFee: true,
  totalAmount: true,
  incidentDate: true,
  createdAt: true,
};

export const useClaimsDashboardStore = create<ClaimsDashboardState>((set) => ({
  // Initial state
  searchTerm: '',
  selectedStatuses: [],
  sortOption: 'created-newest',
  viewMode: 'table',
  columnVisibility: defaultColumnVisibility,
  tableSort: undefined,
  selectedIndex: -1,
  selectedClaim: null,
  isModalOpen: false,

  // Actions
  setSearchTerm: (term: string) => set({ searchTerm: term }),
  setSelectedStatuses: (statuses: string[]) =>
    set({ selectedStatuses: statuses }),
  setSortOption: (option: SortOption) => set({ sortOption: option }),
  setViewMode: (mode: 'table' | 'cards') => set({ viewMode: mode }),
  setColumnVisibility: (visibility: Record<string, boolean>) =>
    set({ columnVisibility: visibility }),
  updateColumnVisibility: (column: string, visible: boolean) =>
    set((state) => ({
      columnVisibility: { ...state.columnVisibility, [column]: visible },
    })),
  resetColumnVisibility: () =>
    set({ columnVisibility: defaultColumnVisibility }),
  setTableSort: (sort: SortOption | undefined) => set({ tableSort: sort }),
  setSelectedIndex: (index: number | ((prev: number) => number)) =>
    set((state) => ({
      selectedIndex:
        typeof index === 'function' ? index(state.selectedIndex) : index,
    })),
  setSelectedClaim: (claim: FormattedClaim | null) =>
    set({ selectedClaim: claim }),
  setIsModalOpen: (open: boolean) => set({ isModalOpen: open }),
  openModal: (claim: FormattedClaim) =>
    set({ selectedClaim: claim, isModalOpen: true }),
  closeModal: () => set({ isModalOpen: false, selectedClaim: null }),
}));
