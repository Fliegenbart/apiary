import { useQuery } from "@tanstack/react-query";
import type { QueryFunction, QueryKey, UseQueryOptions, UseQueryResult } from "@tanstack/react-query";
import { customFetch } from "./custom-fetch";
import type { ErrorType } from "./custom-fetch";

export type HiveAuditEvent = {
  id: number;
  hiveId: number | null;
  actorUserId: number | null;
  actorName: string | null;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown>;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
};

export const getHiveAuditEventsUrl = (hiveId: number) => `/api/hives/${hiveId}/audit-events`;

export const listHiveAuditEvents = async (
  hiveId: number,
  options?: RequestInit,
): Promise<HiveAuditEvent[]> => {
  return customFetch<HiveAuditEvent[]>(getHiveAuditEventsUrl(hiveId), {
    ...options,
    method: "GET",
  });
};

export const getHiveAuditEventsQueryKey = (hiveId: number) => [`/api/hives/${hiveId}/audit-events`] as const;

export const getHiveAuditEventsQueryOptions = <
  TData = Awaited<ReturnType<typeof listHiveAuditEvents>>,
  TError = ErrorType<unknown>,
>(
  hiveId: number,
  options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listHiveAuditEvents>>, TError, TData>;
    request?: Parameters<typeof customFetch>[1];
  },
) => {
  const { query: queryOptions, request: requestOptions } = options ?? {};
  const queryKey = queryOptions?.queryKey ?? getHiveAuditEventsQueryKey(hiveId);
  const queryFn: QueryFunction<Awaited<ReturnType<typeof listHiveAuditEvents>>> = ({ signal }) =>
    listHiveAuditEvents(hiveId, { signal, ...requestOptions });

  return { queryKey, queryFn, ...queryOptions } as UseQueryOptions<
    Awaited<ReturnType<typeof listHiveAuditEvents>>,
    TError,
    TData
  > & { queryKey: QueryKey };
};

export type HiveAuditEventsQueryResult = NonNullable<Awaited<ReturnType<typeof listHiveAuditEvents>>>;
export type HiveAuditEventsQueryError = ErrorType<unknown>;

export function useListHiveAuditEvents<
  TData = Awaited<ReturnType<typeof listHiveAuditEvents>>,
  TError = ErrorType<unknown>,
>(
  hiveId: number,
  options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listHiveAuditEvents>>, TError, TData>;
    request?: Parameters<typeof customFetch>[1];
  },
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = getHiveAuditEventsQueryOptions(hiveId, options);
  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  return { ...query, queryKey: queryOptions.queryKey };
}
