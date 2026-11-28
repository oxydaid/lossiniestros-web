import type {
  DivisionItem,
  Member,
  MemberPayload,
  PaginatedMembers,
  RankItem,
  SiteContent,
} from '@/types/content';
import { prepareImageForUpload, type ImageUploadPreset } from '@/utils/imageCompress';

async function request<T>(url: string, options?: RequestInit, bypassCache = false): Promise<T> {
  const isMutation = Boolean(options?.method && options.method !== 'GET');
  const res = await fetch(url, {
    credentials: 'include',
    ...(bypassCache || isMutation ? { cache: 'no-store' as RequestCache } : {}),
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export interface SessionInfo {
  authenticated: boolean;
  storageMode?: {
    database: string;
    blob: string;
  };
}

export interface BootstrapPayload {
  content: SiteContent;
  highCommand: Member[];
}

export const api = {
  getBootstrap(fresh = false): Promise<BootstrapPayload> {
    return request<BootstrapPayload>(
      `/api/bootstrap${fresh ? '?fresh=1' : ''}`,
      undefined,
      fresh
    );
  },
  getContent(fresh = false): Promise<SiteContent> {
    return request<SiteContent>(`/api/content${fresh ? '?fresh=1' : ''}`, undefined, fresh);
  },
  updateContent(payload: SiteContent): Promise<SiteContent> {
    return request<SiteContent>('/api/content', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  getMembers(params?: {
    search?: string;
    division?: string;
    status?: string;
    highCommand?: boolean;
    includeDivisions?: boolean;
    fresh?: boolean;
    page?: number;
    limit?: number;
  }): Promise<PaginatedMembers> {
    const q = new URLSearchParams();
    if (params?.search) q.set('search', params.search);
    if (params?.division && params.division !== 'ALL') q.set('division', params.division);
    if (params?.status && params.status !== 'ALL') q.set('status', params.status);
    if (params?.highCommand !== undefined) q.set('highCommand', String(params.highCommand));
    if (params?.includeDivisions === false) q.set('includeDivisions', 'false');
    if (params?.fresh) q.set('fresh', '1');
    if (params?.page) q.set('page', String(params.page));
    if (params?.limit) q.set('limit', String(params.limit));
    const qs = q.toString();
    return request<PaginatedMembers>(
      `/api/members${qs ? `?${qs}` : ''}`,
      undefined,
      Boolean(params?.fresh || params?.search)
    );
  },
  createMember(payload: MemberPayload): Promise<Member> {
    return request<Member>('/api/members', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateMember(id: number, payload: MemberPayload): Promise<Member> {
    return request<Member>(`/api/members/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  deleteMember(id: number): Promise<{ deleted: boolean; id: number }> {
    return request<{ deleted: boolean; id: number }>(`/api/members/${id}`, {
      method: 'DELETE',
    });
  },
  getDivisions(fresh = false): Promise<{ items: DivisionItem[] }> {
    return request<{ items: DivisionItem[] }>(
      `/api/divisions${fresh ? '?fresh=1' : ''}`,
      undefined,
      fresh
    );
  },
  createDivision(payload: Omit<DivisionItem, 'id'>): Promise<DivisionItem> {
    return request<DivisionItem>('/api/divisions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateDivision(id: number, payload: Omit<DivisionItem, 'id'>): Promise<DivisionItem> {
    return request<DivisionItem>(`/api/divisions?id=${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  deleteDivision(id: number): Promise<{ deleted: boolean; id: number }> {
    return request<{ deleted: boolean; id: number }>(`/api/divisions?id=${id}`, {
      method: 'DELETE',
    });
  },
  getRanks(fresh = false): Promise<{ items: RankItem[] }> {
    return request<{ items: RankItem[] }>(
      `/api/ranks${fresh ? '?fresh=1' : ''}`,
      undefined,
      fresh
    );
  },
  createRank(payload: Omit<RankItem, 'id'>): Promise<RankItem> {
    return request<RankItem>('/api/ranks', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateRank(id: number, payload: Omit<RankItem, 'id'>): Promise<RankItem> {
    return request<RankItem>(`/api/ranks?id=${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  deleteRank(id: number): Promise<{ deleted: boolean; id: number }> {
    return request<{ deleted: boolean; id: number }>(`/api/ranks?id=${id}`, {
      method: 'DELETE',
    });
  },
  async uploadImage(
    file: File,
    previousUrl?: string,
    preset: ImageUploadPreset = 'default'
  ): Promise<{ url: string; storage: string; compressedBytes: number; contentType: string }> {
    const prepared = await prepareImageForUpload(file, preset);
    const res = await request<{ url: string; storage: string }>('/api/upload', {
      method: 'POST',
      body: JSON.stringify({
        filename: prepared.filename,
        contentType: prepared.contentType,
        dataBase64: prepared.dataBase64,
        previousUrl,
        preset,
      }),
    });
    return {
      ...res,
      compressedBytes: prepared.compressedBytes,
      contentType: prepared.contentType,
    };
  },
  deleteUploadedImage(url: string): Promise<{ deleted: boolean }> {
    return request<{ deleted: boolean }>('/api/upload', {
      method: 'DELETE',
      body: JSON.stringify({ url }),
    });
  },
  getSession(): Promise<SessionInfo> {
    return request<SessionInfo>('/api/auth/session', undefined, true);
  },
  login(password: string): Promise<{ authenticated: boolean }> {
    return request<{ authenticated: boolean }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  },
  logout(): Promise<{ authenticated: boolean }> {
    return request<{ authenticated: boolean }>('/api/auth/logout', {
      method: 'POST',
    });
  },
};
