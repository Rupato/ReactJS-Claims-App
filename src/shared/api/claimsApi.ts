import { RawClaim } from '@/features/claims-management/types';
import baseApi, { ApiResponse } from './baseApi';

export interface ClaimsQueryParams {
  _start?: number;
  _limit?: number;
  status?: string;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
}

export type ClaimsApiResponse<T> = ApiResponse<T>;

export class ClaimsApiService {
  private api = baseApi;

  // Claims CRUD operations
  async getClaims(
    params: ClaimsQueryParams = {}
  ): Promise<ClaimsApiResponse<RawClaim[]>> {
    // Convert our params to API format
    const apiParams: Record<string, string> = {};

    if (params._start !== undefined)
      apiParams._start = params._start.toString();
    if (params._limit !== undefined)
      apiParams._limit = params._limit.toString();
    if (params.status) apiParams.status = params.status;
    if (params.search) apiParams.search = params.search;
    if (params.sort) apiParams._sort = params.sort;
    if (params.order) apiParams._order = params.order;

    return this.api.get<RawClaim[]>('/claims', apiParams);
  }

  async getClaimById(id: number): Promise<ClaimsApiResponse<RawClaim>> {
    return this.api.get<RawClaim>(`/claims/${id}`);
  }

  async createClaim(
    claimData: Omit<RawClaim, 'id'>
  ): Promise<ClaimsApiResponse<RawClaim>> {
    return this.api.post<RawClaim>('/claims', claimData);
  }

  async updateClaim(
    id: number,
    updates: Partial<RawClaim>
  ): Promise<ClaimsApiResponse<RawClaim>> {
    return this.api.patch<RawClaim>(`/claims/${id}`, updates);
  }

  async deleteClaim(id: number): Promise<ClaimsApiResponse<void>> {
    return this.api.delete<void>(`/claims/${id}`);
  }

  // Bulk operations
  async getClaimsByStatus(
    status: string,
    params: Omit<ClaimsQueryParams, 'status'> = {}
  ): Promise<ClaimsApiResponse<RawClaim[]>> {
    return this.getClaims({ ...params, status });
  }

  async getClaimsCount(): Promise<ClaimsApiResponse<{ total: number }>> {
    return this.api.get<{ total: number }>('/claims/count');
  }

  // Search operations
  async searchClaims(
    query: string,
    params: Omit<ClaimsQueryParams, 'search'> = {}
  ): Promise<ClaimsApiResponse<RawClaim[]>> {
    return this.getClaims({ ...params, search: query });
  }

  // Utility methods
  async healthCheck(): Promise<
    ClaimsApiResponse<{ status: string; timestamp: string }>
  > {
    return this.api.get<{ status: string; timestamp: string }>('/health');
  }

  // Batch operations (if supported by API)
  async batchUpdate(
    updates: Array<{ id: number; data: Partial<RawClaim> }>
  ): Promise<ClaimsApiResponse<RawClaim[]>> {
    return this.api.post<RawClaim[]>('/claims/batch', { updates });
  }

  async batchDelete(
    ids: number[]
  ): Promise<ClaimsApiResponse<{ deleted: number[] }>> {
    return this.api.post<{ deleted: number[] }>('/claims/batch-delete', {
      ids,
    });
  }
}

// Create and export default instance
const claimsApi = new ClaimsApiService();

export default claimsApi;
