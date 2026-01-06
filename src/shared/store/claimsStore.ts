import { create } from 'zustand';
import { FormattedClaim, RawClaim } from '@/features/claims-management/types';

interface ClaimsStore {
  claims: FormattedClaim[];
  isLoading: boolean;
  hasData: boolean;
  error: string | null;
  loadInitialData: () => Promise<void>;
  refreshData: () => Promise<void>;
}

const formatClaim = (claim: RawClaim): FormattedClaim => ({
  ...claim,
  insuredItem: claim.insuredName, // Map insuredName to insuredItem
  formattedClaimAmount: `$${parseFloat(claim.amount).toFixed(2)}`,
  formattedProcessingFee: `$${parseFloat(claim.processingFee).toFixed(2)}`,
  formattedTotalAmount: `$${(parseFloat(claim.amount) + parseFloat(claim.processingFee)).toFixed(2)}`,
  formattedIncidentDate: new Date(claim.incidentDate).toLocaleDateString(),
  formattedCreatedDate: new Date(claim.createdAt).toLocaleDateString(),
});

export const useClaimsStore = create<ClaimsStore>((set, get) => ({
  claims: [],
  isLoading: false,
  hasData: false,
  error: null,

  loadInitialData: async () => {
    try {
      set({ isLoading: true, error: null });

      const response = await fetch(
        'http://localhost:8001/claims?_start=0&_limit=1000'
      );
      if (!response.ok) {
        throw new Error(`Failed to fetch claims: ${response.status}`);
      }

      const rawClaims: RawClaim[] = await response.json();
      const formattedClaims = rawClaims.map(formatClaim);

      set({
        claims: formattedClaims,
        hasData: true,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to load claims',
      });
    }
  },

  refreshData: async () => {
    await get().loadInitialData();
  },
}));
