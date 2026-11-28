import { apiFetch } from './client';

const API_URL = '/api/v1/repertoires';

// ============================================================================
// Types
// ============================================================================

export type RepertoireSide = 'white' | 'black';

export interface Repertoire {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  side: RepertoireSide;
  revision: number;
  created_at: string;
  updated_at: string;
}

export interface CreateRepertoireRequest {
  name: string;
  description?: string | null;
  side: RepertoireSide;
}

export interface UpdateRepertoireRequest {
  name?: string;
  description?: string | null;
  side?: RepertoireSide;
}

export interface RepertoireLine {
  id: string;
  tag: string | null;
  moves: string[];
  analytic_version: number;
  children: RepertoireLine[];
}

export interface CreateRepertoireLineRequest {
  tag?: string | null;
  moves: string[];
}

export interface UpdateRepertoireLineRequest {
  tag?: string | null;
  moves?: string[];
}

// ============================================================================
// Batch line updates
// ============================================================================

/**
 * Создание линии.
 *
 * client_key - временный ключ линии внутри одного PATCH-запроса.
 * Он не является UUID и не сохраняется как идентификатор в БД.
 *
 * Для родителя используется ровно одна ссылка:
 * - parent_id - UUID существующей линии;
 * - parent_client_key - client_key новой линии из того же запроса.
 *
 * Если обе ссылки отсутствуют, создаётся корневая линия.
 */
export interface LineBatchCreate {
  client_key: string;
  parent_id?: string | null;
  parent_client_key?: string | null;
  tag?: string | null;
  moves: string[];
}

/**
 * Обновление существующей линии.
 *
 * Не передавай поле, которое не требуется изменять.
 * tag: null явно очищает тег.
 */
export interface LineBatchUpdate {
  line_id: string;
  tag?: string | null;
  moves?: string[];
}

/**
 * Пакетное изменение дерева репертуария.
 */
export interface LinePatchRequest {
  revision: number;
  create?: LineBatchCreate[];
  update?: LineBatchUpdate[];
  delete?: string[];
}

export interface LinePatchResponse {
  revision: number;
}

// ============================================================================
// API errors
// ============================================================================

export class ApiRequestError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
  }
}

interface ApiErrorBody {
  detail?: string | { msg?: string }[];
  message?: string;
}

// ============================================================================
// Request helper
// ============================================================================

async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);

  if (init.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await apiFetch(`${API_URL}${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;

    try {
      const body = (await response.json()) as ApiErrorBody;

      if (typeof body.detail === 'string') {
        message = body.detail;
      } else if (Array.isArray(body.detail)) {
        message = body.detail
          .map((item) => item.msg)
          .filter((item): item is string => Boolean(item))
          .join('; ');
      } else if (body.message) {
        message = body.message;
      }
    } catch {
      // Ответ сервера может быть пустым или не содержать JSON.
    }

    throw new ApiRequestError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

// ============================================================================
// Repertoires
// ============================================================================

export interface RepertoireListResponse {
  items: Repertoire[]
  page: number
  pages: number
}

export async function getRepertoires(
  page: number,
): Promise<RepertoireListResponse> {
  return request<RepertoireListResponse>(`?page=${page}`);
}

export async function getRepertoire(
  repertoireId: string,
): Promise<Repertoire> {
  return request<Repertoire>(`/${repertoireId}`);
}

export async function getRepertoireLines(
  repertoireId: string,
): Promise<RepertoireLine> {
  return request<RepertoireLine>(`/${repertoireId}/lines`);
}

export async function createRepertoire(
  data: CreateRepertoireRequest,
): Promise<Repertoire> {
  return request<Repertoire>('', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateRepertoire(
  repertoireId: string,
  data: UpdateRepertoireRequest,
): Promise<Repertoire> {
  return request<Repertoire>(`/${repertoireId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteRepertoire(
  repertoireId: string,
): Promise<void> {
  return request<void>(`/${repertoireId}`, {
    method: 'DELETE',
  });
}

export async function patchRepertoireLines(
  repertoireId: string,
  data: LinePatchRequest,
): Promise<LinePatchResponse> {
  return request<LinePatchResponse>(`/${repertoireId}/lines`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}