import { useEffect } from 'react';
import { saveTablePreferences } from '@/shared/utils';

interface UseDashboardEffectsProps {
  columnVisibility: Record<string, boolean>;
  tableSort?: string;
  refreshData: () => void;
  shouldRefresh?: boolean;
}

export const useDashboardEffects = ({
  columnVisibility,
  tableSort,
  refreshData,
  shouldRefresh,
}: UseDashboardEffectsProps) => {
  // Save preferences when they change
  useEffect(() => {
    const savePreferences = () => {
      saveTablePreferences(columnVisibility, tableSort);
    };
    savePreferences();
  }, [columnVisibility, tableSort]);

  // Check for refresh signal from navigation
  useEffect(() => {
    if (shouldRefresh) {
      refreshData();
      // This will be handled at component level
    }
  }, [shouldRefresh, refreshData]);
};
