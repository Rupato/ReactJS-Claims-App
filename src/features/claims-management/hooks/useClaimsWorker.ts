import { useState, useEffect, useCallback } from 'react';
import {
  RawClaim,
  WorkerState,
  FormattedClaim,
} from '@/features/claims-management/types';
import claimsApi from '@/shared/api/claimsApi';

export function useClaimsWorker() {
  const [state, setState] = useState<WorkerState>({
    isLoading: false,
    claims: [], // Current window of 1000 records
    totalRecords: 1000000,
    hasData: false,
    error: null,
    loadedChunks: [],
  });

  // Load 1 chunk initially (1000 records)
  const loadAllData = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      const response = await claimsApi.getClaims({ _start: 0, _limit: 1000 });
      const rawClaims = response.data;

      // Format claims
      const formattedClaims: FormattedClaim[] = rawClaims.map(
        (claim: RawClaim) => ({
          ...claim,
          insuredItem: claim.insuredName, // Map insuredName to insuredItem
          formattedClaimAmount: `$${parseFloat(claim.amount).toFixed(2)}`,
          formattedProcessingFee: `$${parseFloat(claim.processingFee).toFixed(2)}`,
          formattedTotalAmount: `$${(parseFloat(claim.amount) + parseFloat(claim.processingFee)).toFixed(2)}`,
          formattedIncidentDate: new Date(
            claim.incidentDate
          ).toLocaleDateString(),
          formattedCreatedDate: new Date(claim.createdAt).toLocaleDateString(),
        })
      );

      // Update UI with initial chunk
      setState((prev) => ({
        ...prev,
        claims: formattedClaims, // 1000 records
        hasData: true,
        isLoading: false,
        loadedChunks: [
          { start: 0, end: formattedClaims.length - 1, data: formattedClaims },
        ],
      }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to load initial claims',
      }));
    }
  }, []);

  // Load chunk for specific range (replace current chunk)
  const loadChunkForRange = useCallback(
    async (startIndex: number, limit: number): Promise<FormattedClaim[]> => {
      try {
        const response = await claimsApi.getClaims({
          _start: startIndex,
          _limit: limit,
        });
        const rawClaims = response.data;

        // Format claims
        const formattedClaims: FormattedClaim[] = rawClaims.map(
          (claim: RawClaim) => ({
            ...claim,
            insuredItem: claim.insuredName, // Map insuredName to insuredItem
            formattedClaimAmount: `$${parseFloat(claim.amount).toFixed(2)}`,
            formattedProcessingFee: `$${parseFloat(claim.processingFee).toFixed(2)}`,
            formattedTotalAmount: `$${(parseFloat(claim.amount) + parseFloat(claim.processingFee)).toFixed(2)}`,
            formattedIncidentDate: new Date(
              claim.incidentDate
            ).toLocaleDateString(),
            formattedCreatedDate: new Date(
              claim.createdAt
            ).toLocaleDateString(),
          })
        );

        // Add new chunk to cache and update current display
        setState((prev) => {
          const newChunk = {
            start: startIndex,
            end: startIndex + formattedClaims.length - 1,
            data: formattedClaims,
          };

          // Add to loaded chunks, keeping up to 3 recent chunks, with new chunk at front
          let updatedChunks = [
            ...prev.loadedChunks.filter((c) => c.start !== startIndex),
            newChunk,
          ]; // Remove if exists, add new
          if (updatedChunks.length > 3) {
            updatedChunks = updatedChunks.slice(-3); // Keep only last 3 chunks
          }

          // Move the new chunk to the front so loadedChunks[0] is the current chunk
          const newChunkIndex = updatedChunks.findIndex(
            (c) => c.start === startIndex
          );
          if (newChunkIndex > 0) {
            const [currentChunk] = updatedChunks.splice(newChunkIndex, 1);
            updatedChunks.unshift(currentChunk);
          }

          return {
            ...prev,
            claims: formattedClaims, // Show new chunk
            loadedChunks: updatedChunks,
          };
        });

        return formattedClaims;
      } catch (error) {
        console.error(' Error loading chunk:', error);
        return [];
      }
    },
    []
  );

  // Switch to a chunk that's already loaded (for navigation within sliding window)
  const switchToLoadedChunk = useCallback((targetChunkStart: number) => {
    setState((prev) => {
      const storedChunk = prev.loadedChunks.find(
        (chunk) => chunk.start === targetChunkStart && chunk.data
      );
      if (!storedChunk || !storedChunk.data) {
        return prev; // Chunk not found or no data
      }
      const newState = {
        ...prev,
        claims: storedChunk.data, // Use stored data directly
        loadedChunks: [storedChunk], // Replace with just this chunk
      };

      return newState;
    });
  }, []);

  // Load all data on mount
  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  return {
    // State
    ...state,

    // Actions
    loadChunkForRange,
    switchToLoadedChunk,
    loadAllData,
    refreshData: loadAllData, // ← Add refresh method
  };
}
