import React, { useState, useRef, useCallback, useEffect } from 'react';
import { FormattedClaim, SortOption } from '@/shared/ui/types';
import {
  handleTableKeyboardNavigation,
  handleCardKeyboardNavigation,
} from '@/shared/utils';
import { useClaimsDashboardStore } from '@/shared/store/claimsDashboardStore';

interface UseDashboardEventsProps {
  formattedClaims: FormattedClaim[];
  startIndex: number;
  endIndex: number;
  rowHeight: number;
  cardStartIndex: number;
  cardEndIndex: number;
  cardsPerRow: number;
  loadedChunks: { start: number; end: number; data: FormattedClaim[] }[];
  loadChunkForRange: (start: number, size: number) => void;
  switchToLoadedChunk: (start: number) => void;
  viewMode: 'table' | 'cards';
}

export const useDashboardEvents = ({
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
}: UseDashboardEventsProps) => {
  const [selectedCardIndex, setSelectedCardIndex] = useState<number>(-1);
  const [lastKeyboardNavigation, setLastKeyboardNavigation] =
    useState<number>(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const cardsContainerRef = useRef<HTMLDivElement>(null);

  const { selectedIndex, setSelectedIndex, openModal, setTableSort } =
    useClaimsDashboardStore();

  // Event handlers
  const handleTableColumnSort = useCallback(
    (sortOption: SortOption) => {
      setTableSort(sortOption);
    },
    [setTableSort]
  );

  const handleRowSelect = useCallback(
    (claim: FormattedClaim) => {
      openModal(claim);
    },
    [openModal]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      setLastKeyboardNavigation(Date.now()); // Mark keyboard navigation

      const isEnterPressed = handleTableKeyboardNavigation(e, {
        selectedIndex,
        startIndex,
        endIndex,
        totalItems: formattedClaims.length,
        stepSize: rowHeight,
        containerRef,
        setSelectedIndex,
      });

      if (
        isEnterPressed &&
        selectedIndex >= 0 &&
        selectedIndex < formattedClaims.length
      ) {
        handleRowSelect(formattedClaims[selectedIndex]);
      }
    },
    [
      selectedIndex,
      startIndex,
      endIndex,
      formattedClaims,
      handleRowSelect,
      rowHeight,
      setSelectedIndex,
    ]
  );

  const handleCardKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      setLastKeyboardNavigation(Date.now()); // Mark keyboard navigation

      const isEnterPressed = handleCardKeyboardNavigation(e, {
        selectedIndex: selectedCardIndex,
        startIndex: cardStartIndex,
        endIndex: cardEndIndex,
        totalItems: formattedClaims.length,
        stepSize: cardsPerRow,
        setSelectedIndex: setSelectedCardIndex,
      });

      if (
        isEnterPressed &&
        selectedCardIndex >= 0 &&
        selectedCardIndex < formattedClaims.length
      ) {
        handleRowSelect(formattedClaims[selectedCardIndex]);
      }
    },
    [
      selectedCardIndex,
      cardStartIndex,
      cardEndIndex,
      formattedClaims,
      handleRowSelect,
      cardsPerRow,
      setSelectedCardIndex,
    ]
  );

  // Load controls
  const handleLoadOlder = useCallback(() => {
    const currentChunkStart = loadedChunks[0]?.start || 0;
    const prevChunkStart = Math.max(0, currentChunkStart - 1000);
    const storedChunk = loadedChunks.find(
      (chunk) => chunk.start === prevChunkStart
    );
    if (storedChunk) {
      switchToLoadedChunk(prevChunkStart);
    } else {
      loadChunkForRange(prevChunkStart, 1000);
    }
    // Scroll to top
    setTimeout(() => {
      if (containerRef.current) containerRef.current.scrollTop = 300;
    }, 100);
  }, [loadedChunks, switchToLoadedChunk, loadChunkForRange]);

  const handleLoadMore = useCallback(() => {
    const currentChunkStart = loadedChunks[0]?.start || 0;
    const nextChunkStart = currentChunkStart + 1000;
    loadChunkForRange(nextChunkStart, 1000);
    // Scroll to top
    setTimeout(() => {
      if (containerRef.current) containerRef.current.scrollTop = 300;
    }, 100);
  }, [loadedChunks, loadChunkForRange]);

  // Effects
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // Only intercept arrow keys if no row is currently selected
      // This allows normal scrolling when a row is already selected
      if (
        selectedIndex === -1 &&
        selectedCardIndex === -1 &&
        (e.key === 'ArrowUp' ||
          e.key === 'ArrowDown' ||
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight')
      ) {
        e.preventDefault();
        setLastKeyboardNavigation(Date.now()); // Mark keyboard navigation start

        if (viewMode === 'table' && containerRef.current) {
          containerRef.current.focus();
          setSelectedIndex(startIndex);
        } else if (viewMode === 'cards' && cardsContainerRef.current) {
          cardsContainerRef.current.focus();
          setSelectedCardIndex(cardStartIndex);
        }
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, [
    selectedIndex,
    selectedCardIndex,
    startIndex,
    cardStartIndex,
    viewMode,
    setSelectedIndex,
  ]);

  // Focus management - scroll to selection only for keyboard navigation
  useEffect(() => {
    const timeSinceKeyboardNav = Date.now() - lastKeyboardNavigation;

    // Only auto-scroll if keyboard navigation happened recently (< 2 seconds)
    if (
      selectedIndex >= 0 &&
      selectedIndex < formattedClaims.length &&
      timeSinceKeyboardNav < 2000
    ) {
      const visibleIndex = selectedIndex - startIndex;
      if (visibleIndex >= 0 && visibleIndex < rowRefs.current.length) {
        const rowElement = rowRefs.current[visibleIndex];
        if (rowElement) {
          // Check if element is visible in viewport
          const container = containerRef.current;
          if (container && rowElement) {
            const containerRect = container.getBoundingClientRect();
            const rowRect = rowElement.getBoundingClientRect();

            // Check if row is fully visible
            const isVisible =
              rowRect.top >= containerRect.top &&
              rowRect.bottom <= containerRect.bottom;

            if (!isVisible) {
              // Only scroll if not visible, and do it smoothly
              rowElement.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
                inline: 'nearest',
              });
            }
          }

          // Focus the element (preventScroll to avoid additional scrolling)
          if (rowElement !== document.activeElement) {
            rowElement.focus({ preventScroll: true });
          }
        }
      }
    }
  }, [
    selectedIndex,
    startIndex,
    formattedClaims.length,
    lastKeyboardNavigation,
  ]);

  return {
    selectedCardIndex,
    containerRef,
    rowRefs,
    cardsContainerRef,
    handleTableColumnSort,
    handleKeyDown,
    handleCardKeyDown,
    handleRowSelect,
    handleLoadOlder,
    handleLoadMore,
  };
};
