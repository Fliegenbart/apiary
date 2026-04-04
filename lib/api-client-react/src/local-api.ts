import {
  useMutation,
  useQuery,
  type MutationFunction,
  type QueryFunction,
  type QueryKey,
  type UseMutationOptions,
  type UseMutationResult,
  type UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";
import type {
  AuthUser,
  BusinessOverview,
  Conditions,
  CreateHiveBody,
  CreateInviteLinkBody,
  CreateNeighborhoodLogBody,
  CreateNoteBody,
  CreateTreatmentBody,
  Hive,
  HiveMember,
  InviteLink,
  InviteMemberBody,
  LearnItem,
  LoginBody,
  MessageResponse,
  NeighborhoodLog,
  Note,
  Photo,
  QueenRecord,
  RegisterBody,
  Treatment,
  UpdateHiveBody,
  UpdateTreatmentBody,
  UploadPhotoBody,
  UploadVoiceNoteBody,
  VoiceNote,
} from "./generated/api.schemas";
import type { BodyType, ErrorType } from "./custom-fetch";
import {
  createLocalHive,
  createLocalInviteLink,
  createLocalNeighborhoodLog,
  createLocalNote,
  createLocalTreatment,
  getLocalBusinessOverview,
  getLocalConditions,
  getLocalHive,
  getLocalLearnContent,
  getLocalMe,
  inviteLocalMember,
  listLocalHiveAuditEvents,
  listLocalNeighborhoodLogs,
  listLocalHiveTreatments,
  listLocalHives,
  listLocalMembers,
  listLocalNotes,
  listLocalPhotos,
  listLocalQueenHistory,
  listLocalRecentNotes,
  listLocalTreatments,
  listLocalVoiceNotes,
  loginLocalUser,
  logoutLocalUser,
  registerLocalUser,
  removeLocalMember,
  updateLocalHive,
  updateLocalTreatment,
  uploadLocalPhoto,
  uploadLocalVoiceNote,
  type HiveAuditEvent,
} from "./local-store";

type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<T> = T extends AwaitedInput<infer Value> ? Value : never;

type LocalQueryOptions<TData, TError> = {
  query?: UseQueryOptions<TData, TError, TData>;
  request?: unknown;
};

type LocalMutationOptions<TData, TVariables, TError, TContext> = {
  mutation?: UseMutationOptions<TData, TError, TVariables, TContext>;
  request?: unknown;
};

function makeQueryOptions<TData, TError = ErrorType<unknown>>(
  baseQueryKey: QueryKey,
  runner: () => Promise<TData>,
  options?: LocalQueryOptions<TData, TError>,
) {
  const queryOptions = options?.query;
  const queryKey = queryOptions?.queryKey ?? baseQueryKey;
  const queryFn: QueryFunction<TData> = () => runner();

  return {
    queryKey,
    queryFn,
    ...queryOptions,
  } as UseQueryOptions<TData, TError, TData> & { queryKey: QueryKey };
}

function makeMutationOptions<TData, TVariables, TError = ErrorType<void>, TContext = unknown>(
  mutationKey: QueryKey,
  runner: MutationFunction<TData, TVariables>,
  options?: LocalMutationOptions<TData, TVariables, TError, TContext>,
) {
  const mutationOptions =
    options?.mutation && "mutationKey" in options.mutation && options.mutation.mutationKey
      ? options.mutation
      : { ...options?.mutation, mutationKey };

  return {
    mutationFn: runner,
    ...mutationOptions,
  } as UseMutationOptions<TData, TError, TVariables, TContext>;
}

export const getGetMeQueryKey = () => ["local", "me"] as const;

export const getGetMeQueryOptions = <
  TData = Awaited<ReturnType<typeof getLocalMe>>,
  TError = ErrorType<unknown>,
>(
  options?: LocalQueryOptions<Awaited<ReturnType<typeof getLocalMe>>, TError>,
) => makeQueryOptions(getGetMeQueryKey(), () => getLocalMe(), options) as UseQueryOptions<
  Awaited<ReturnType<typeof getLocalMe>>,
  TError,
  TData
> & { queryKey: QueryKey };

export function useGetMe<
  TData = Awaited<ReturnType<typeof getLocalMe>>,
  TError = ErrorType<unknown>,
>(
  options?: LocalQueryOptions<Awaited<ReturnType<typeof getLocalMe>>, TError>,
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = getGetMeQueryOptions<TData, TError>(options);
  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  return { ...query, queryKey: queryOptions.queryKey };
}

export const getRegisterMutationOptions = <
  TError = ErrorType<void>,
  TContext = unknown,
>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof registerLocalUser>>,
    { data: BodyType<RegisterBody> },
    TError,
    TContext
  >,
) =>
  makeMutationOptions(
    ["local", "register"],
    ({ data }) => registerLocalUser(data),
    options,
  );

export const useRegister = <TError = ErrorType<void>, TContext = unknown>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof registerLocalUser>>,
    { data: BodyType<RegisterBody> },
    TError,
    TContext
  >,
): UseMutationResult<
  Awaited<ReturnType<typeof registerLocalUser>>,
  TError,
  { data: BodyType<RegisterBody> },
  TContext
> => useMutation(getRegisterMutationOptions(options));

export const getLoginMutationOptions = <
  TError = ErrorType<void>,
  TContext = unknown,
>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof loginLocalUser>>,
    { data: BodyType<LoginBody> },
    TError,
    TContext
  >,
) =>
  makeMutationOptions(
    ["local", "login"],
    ({ data }) => loginLocalUser(data),
    options,
  );

export const useLogin = <TError = ErrorType<void>, TContext = unknown>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof loginLocalUser>>,
    { data: BodyType<LoginBody> },
    TError,
    TContext
  >,
): UseMutationResult<
  Awaited<ReturnType<typeof loginLocalUser>>,
  TError,
  { data: BodyType<LoginBody> },
  TContext
> => useMutation(getLoginMutationOptions(options));

export const getLogoutMutationOptions = <
  TError = ErrorType<void>,
  TContext = unknown,
>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof logoutLocalUser>>,
    void,
    TError,
    TContext
  >,
) =>
  makeMutationOptions(["local", "logout"], () => logoutLocalUser(), options);

export const useLogout = <TError = ErrorType<void>, TContext = unknown>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof logoutLocalUser>>,
    void,
    TError,
    TContext
  >,
): UseMutationResult<Awaited<ReturnType<typeof logoutLocalUser>>, TError, void, TContext> =>
  useMutation(getLogoutMutationOptions(options));

export const getListHivesQueryKey = () => ["local", "hives"] as const;

export const getListHivesQueryOptions = <
  TData = Awaited<ReturnType<typeof listLocalHives>>,
  TError = ErrorType<unknown>,
>(
  options?: LocalQueryOptions<Awaited<ReturnType<typeof listLocalHives>>, TError>,
) => makeQueryOptions(getListHivesQueryKey(), () => listLocalHives(), options) as UseQueryOptions<
  Awaited<ReturnType<typeof listLocalHives>>,
  TError,
  TData
> & { queryKey: QueryKey };

export function useListHives<
  TData = Awaited<ReturnType<typeof listLocalHives>>,
  TError = ErrorType<unknown>,
>(
  options?: LocalQueryOptions<Awaited<ReturnType<typeof listLocalHives>>, TError>,
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = getListHivesQueryOptions<TData, TError>(options);
  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  return { ...query, queryKey: queryOptions.queryKey };
}

export const getCreateHiveMutationOptions = <
  TError = ErrorType<void>,
  TContext = unknown,
>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof createLocalHive>>,
    { data: BodyType<CreateHiveBody> },
    TError,
    TContext
  >,
) =>
  makeMutationOptions(
    ["local", "hives", "create"],
    ({ data }) => createLocalHive(data),
    options,
  );

export const useCreateHive = <TError = ErrorType<void>, TContext = unknown>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof createLocalHive>>,
    { data: BodyType<CreateHiveBody> },
    TError,
    TContext
  >,
): UseMutationResult<
  Awaited<ReturnType<typeof createLocalHive>>,
  TError,
  { data: BodyType<CreateHiveBody> },
  TContext
> => useMutation(getCreateHiveMutationOptions(options));

export const getHiveQueryKey = (hiveId: number) => ["local", "hives", hiveId] as const;

export function useGetHive<
  TData = Awaited<ReturnType<typeof getLocalHive>>,
  TError = ErrorType<unknown>,
>(
  hiveId: number,
  options?: LocalQueryOptions<Awaited<ReturnType<typeof getLocalHive>>, TError>,
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = makeQueryOptions(getHiveQueryKey(hiveId), () => getLocalHive(hiveId), options) as UseQueryOptions<
    Awaited<ReturnType<typeof getLocalHive>>,
    TError,
    TData
  > & { queryKey: QueryKey };
  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  return { ...query, queryKey: queryOptions.queryKey };
}

export const useUpdateHive = <TError = ErrorType<void>, TContext = unknown>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof updateLocalHive>>,
    { hiveId: number; data: BodyType<UpdateHiveBody> },
    TError,
    TContext
  >,
): UseMutationResult<
  Awaited<ReturnType<typeof updateLocalHive>>,
  TError,
  { hiveId: number; data: BodyType<UpdateHiveBody> },
  TContext
> =>
  useMutation(
    makeMutationOptions(
      ["local", "hives", "update"],
      ({ hiveId, data }) => updateLocalHive(hiveId, data),
      options,
    ),
  );

export const getListMembersQueryKey = (hiveId: number) => ["local", "hives", hiveId, "members"] as const;

export function useListMembers<
  TData = Awaited<ReturnType<typeof listLocalMembers>>,
  TError = ErrorType<unknown>,
>(
  hiveId: number,
  options?: LocalQueryOptions<Awaited<ReturnType<typeof listLocalMembers>>, TError>,
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = makeQueryOptions(getListMembersQueryKey(hiveId), () => listLocalMembers(hiveId), options) as UseQueryOptions<
    Awaited<ReturnType<typeof listLocalMembers>>,
    TError,
    TData
  > & { queryKey: QueryKey };
  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  return { ...query, queryKey: queryOptions.queryKey };
}

export const useInviteMember = <TError = ErrorType<void>, TContext = unknown>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof inviteLocalMember>>,
    { hiveId: number; data: BodyType<InviteMemberBody> },
    TError,
    TContext
  >,
): UseMutationResult<
  Awaited<ReturnType<typeof inviteLocalMember>>,
  TError,
  { hiveId: number; data: BodyType<InviteMemberBody> },
  TContext
> =>
  useMutation(
    makeMutationOptions(
      ["local", "members", "invite"],
      ({ hiveId, data }) => inviteLocalMember(hiveId, data),
      options,
    ),
  );

export const useCreateInviteLink = <TError = ErrorType<void>, TContext = unknown>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof createLocalInviteLink>>,
    { hiveId: number; data: BodyType<CreateInviteLinkBody> },
    TError,
    TContext
  >,
): UseMutationResult<
  Awaited<ReturnType<typeof createLocalInviteLink>>,
  TError,
  { hiveId: number; data: BodyType<CreateInviteLinkBody> },
  TContext
> =>
  useMutation(
    makeMutationOptions(
      ["local", "invite-links", "create"],
      ({ hiveId, data }) => createLocalInviteLink(hiveId, data),
      options,
    ),
  );

export const useRemoveMember = <TError = ErrorType<void>, TContext = unknown>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof removeLocalMember>>,
    { hiveId: number; memberId: number },
    TError,
    TContext
  >,
): UseMutationResult<
  Awaited<ReturnType<typeof removeLocalMember>>,
  TError,
  { hiveId: number; memberId: number },
  TContext
> =>
  useMutation(
    makeMutationOptions(
      ["local", "members", "remove"],
      ({ hiveId, memberId }) => removeLocalMember(hiveId, memberId),
      options,
    ),
  );

export const getListNotesQueryKey = (hiveId: number) => ["local", "hives", hiveId, "notes"] as const;

export function useListNotes<
  TData = Awaited<ReturnType<typeof listLocalNotes>>,
  TError = ErrorType<unknown>,
>(
  hiveId: number,
  options?: LocalQueryOptions<Awaited<ReturnType<typeof listLocalNotes>>, TError>,
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = makeQueryOptions(getListNotesQueryKey(hiveId), () => listLocalNotes(hiveId), options) as UseQueryOptions<
    Awaited<ReturnType<typeof listLocalNotes>>,
    TError,
    TData
  > & { queryKey: QueryKey };
  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  return { ...query, queryKey: queryOptions.queryKey };
}

export const getListRecentNotesQueryKey = () => ["local", "notes", "recent"] as const;

export function useListRecentNotes<
  TData = Awaited<ReturnType<typeof listLocalRecentNotes>>,
  TError = ErrorType<unknown>,
>(
  options?: LocalQueryOptions<Awaited<ReturnType<typeof listLocalRecentNotes>>, TError>,
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = makeQueryOptions(
    getListRecentNotesQueryKey(),
    () => listLocalRecentNotes(),
    options,
  ) as UseQueryOptions<
    Awaited<ReturnType<typeof listLocalRecentNotes>>,
    TError,
    TData
  > & { queryKey: QueryKey };
  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  return { ...query, queryKey: queryOptions.queryKey };
}

export const useCreateNote = <TError = ErrorType<void>, TContext = unknown>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof createLocalNote>>,
    { hiveId: number; data: BodyType<CreateNoteBody> },
    TError,
    TContext
  >,
): UseMutationResult<
  Awaited<ReturnType<typeof createLocalNote>>,
  TError,
  { hiveId: number; data: BodyType<CreateNoteBody> },
  TContext
> =>
  useMutation(
    makeMutationOptions(
      ["local", "notes", "create"],
      ({ hiveId, data }) => createLocalNote(hiveId, data),
      options,
    ),
  );

export const getListNeighborhoodLogsQueryKey = (hiveId: number) =>
  ["local", "hives", hiveId, "neighborhood-logs"] as const;

export function useListNeighborhoodLogs<
  TData = Awaited<ReturnType<typeof listLocalNeighborhoodLogs>>,
  TError = ErrorType<unknown>,
>(
  hiveId: number,
  options?: LocalQueryOptions<Awaited<ReturnType<typeof listLocalNeighborhoodLogs>>, TError>,
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = makeQueryOptions(
    getListNeighborhoodLogsQueryKey(hiveId),
    () => listLocalNeighborhoodLogs(hiveId),
    options,
  ) as UseQueryOptions<
    Awaited<ReturnType<typeof listLocalNeighborhoodLogs>>,
    TError,
    TData
  > & { queryKey: QueryKey };
  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  return { ...query, queryKey: queryOptions.queryKey };
}

export const useCreateNeighborhoodLog = <TError = ErrorType<void>, TContext = unknown>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof createLocalNeighborhoodLog>>,
    { hiveId: number; data: BodyType<CreateNeighborhoodLogBody> },
    TError,
    TContext
  >,
): UseMutationResult<
  Awaited<ReturnType<typeof createLocalNeighborhoodLog>>,
  TError,
  { hiveId: number; data: BodyType<CreateNeighborhoodLogBody> },
  TContext
> =>
  useMutation(
    makeMutationOptions(
      ["local", "neighborhood-logs", "create"],
      ({ hiveId, data }) => createLocalNeighborhoodLog(hiveId, data),
      options,
    ),
  );

export const useCreateTreatment = <TError = ErrorType<void>, TContext = unknown>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof createLocalTreatment>>,
    { hiveId: number; data: BodyType<CreateTreatmentBody> },
    TError,
    TContext
  >,
): UseMutationResult<
  Awaited<ReturnType<typeof createLocalTreatment>>,
  TError,
  { hiveId: number; data: BodyType<CreateTreatmentBody> },
  TContext
> =>
  useMutation(
    makeMutationOptions(
      ["local", "treatments", "create"],
      ({ hiveId, data }) => createLocalTreatment(hiveId, data),
      options,
    ),
  );

export const getListAllTreatmentsQueryKey = () => ["local", "treatments"] as const;

export function useListAllTreatments<
  TData = Awaited<ReturnType<typeof listLocalTreatments>>,
  TError = ErrorType<unknown>,
>(
  options?: LocalQueryOptions<Awaited<ReturnType<typeof listLocalTreatments>>, TError>,
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = makeQueryOptions(getListAllTreatmentsQueryKey(), () => listLocalTreatments(), options) as UseQueryOptions<
    Awaited<ReturnType<typeof listLocalTreatments>>,
    TError,
    TData
  > & { queryKey: QueryKey };
  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  return { ...query, queryKey: queryOptions.queryKey };
}

export const getListHiveTreatmentsQueryKey = (hiveId: number) => ["local", "hives", hiveId, "treatments"] as const;

export function useListHiveTreatments<
  TData = Awaited<ReturnType<typeof listLocalHiveTreatments>>,
  TError = ErrorType<unknown>,
>(
  hiveId: number,
  options?: LocalQueryOptions<Awaited<ReturnType<typeof listLocalHiveTreatments>>, TError>,
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = makeQueryOptions(getListHiveTreatmentsQueryKey(hiveId), () => listLocalHiveTreatments(hiveId), options) as UseQueryOptions<
    Awaited<ReturnType<typeof listLocalHiveTreatments>>,
    TError,
    TData
  > & { queryKey: QueryKey };
  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  return { ...query, queryKey: queryOptions.queryKey };
}

export const useUpdateTreatment = <TError = ErrorType<void>, TContext = unknown>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof updateLocalTreatment>>,
    { treatmentId: number; data: BodyType<UpdateTreatmentBody> },
    TError,
    TContext
  >,
): UseMutationResult<
  Awaited<ReturnType<typeof updateLocalTreatment>>,
  TError,
  { treatmentId: number; data: BodyType<UpdateTreatmentBody> },
  TContext
> =>
  useMutation(
    makeMutationOptions(
      ["local", "treatments", "update"],
      ({ treatmentId, data }) => updateLocalTreatment(treatmentId, data),
      options,
    ),
  );

export const getQueenHistoryQueryKey = (hiveId: number) => ["local", "hives", hiveId, "queen-history"] as const;

export function useGetQueenHistory<
  TData = Awaited<ReturnType<typeof listLocalQueenHistory>>,
  TError = ErrorType<unknown>,
>(
  hiveId: number,
  options?: LocalQueryOptions<Awaited<ReturnType<typeof listLocalQueenHistory>>, TError>,
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = makeQueryOptions(getQueenHistoryQueryKey(hiveId), () => listLocalQueenHistory(hiveId), options) as UseQueryOptions<
    Awaited<ReturnType<typeof listLocalQueenHistory>>,
    TError,
    TData
  > & { queryKey: QueryKey };
  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  return { ...query, queryKey: queryOptions.queryKey };
}

export const getListPhotosQueryKey = (hiveId: number) => ["local", "hives", hiveId, "photos"] as const;

export function useListPhotos<
  TData = Awaited<ReturnType<typeof listLocalPhotos>>,
  TError = ErrorType<unknown>,
>(
  hiveId: number,
  options?: LocalQueryOptions<Awaited<ReturnType<typeof listLocalPhotos>>, TError>,
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = makeQueryOptions(getListPhotosQueryKey(hiveId), () => listLocalPhotos(hiveId), options) as UseQueryOptions<
    Awaited<ReturnType<typeof listLocalPhotos>>,
    TError,
    TData
  > & { queryKey: QueryKey };
  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  return { ...query, queryKey: queryOptions.queryKey };
}

export const getListVoiceNotesQueryKey = (hiveId: number) =>
  ["local", "hives", hiveId, "voice-notes"] as const;

export function useListVoiceNotes<
  TData = Awaited<ReturnType<typeof listLocalVoiceNotes>>,
  TError = ErrorType<unknown>,
>(
  hiveId: number,
  options?: LocalQueryOptions<Awaited<ReturnType<typeof listLocalVoiceNotes>>, TError>,
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = makeQueryOptions(
    getListVoiceNotesQueryKey(hiveId),
    () => listLocalVoiceNotes(hiveId),
    options,
  ) as UseQueryOptions<
    Awaited<ReturnType<typeof listLocalVoiceNotes>>,
    TError,
    TData
  > & { queryKey: QueryKey };
  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  return { ...query, queryKey: queryOptions.queryKey };
}

export const useUploadPhoto = <TError = ErrorType<void>, TContext = unknown>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof uploadLocalPhoto>>,
    { hiveId: number; data: BodyType<UploadPhotoBody> },
    TError,
    TContext
  >,
): UseMutationResult<
  Awaited<ReturnType<typeof uploadLocalPhoto>>,
  TError,
  { hiveId: number; data: BodyType<UploadPhotoBody> },
  TContext
> =>
  useMutation(
    makeMutationOptions(
      ["local", "photos", "upload"],
      ({ hiveId, data }) => uploadLocalPhoto(hiveId, data),
      options,
    ),
  );

export const useUploadVoiceNote = <TError = ErrorType<void>, TContext = unknown>(
  options?: LocalMutationOptions<
    Awaited<ReturnType<typeof uploadLocalVoiceNote>>,
    { hiveId: number; data: BodyType<UploadVoiceNoteBody> },
    TError,
    TContext
  >,
): UseMutationResult<
  Awaited<ReturnType<typeof uploadLocalVoiceNote>>,
  TError,
  { hiveId: number; data: BodyType<UploadVoiceNoteBody> },
  TContext
> =>
  useMutation(
    makeMutationOptions(
      ["local", "voice-notes", "upload"],
      ({ hiveId, data }) => uploadLocalVoiceNote(hiveId, data),
      options,
    ),
  );

export const getHiveAuditEventsQueryKey = (hiveId: number) => ["local", "hives", hiveId, "audit"] as const;

export function useListHiveAuditEvents<
  TData = Awaited<ReturnType<typeof listLocalHiveAuditEvents>>,
  TError = ErrorType<unknown>,
>(
  hiveId: number,
  options?: LocalQueryOptions<Awaited<ReturnType<typeof listLocalHiveAuditEvents>>, TError>,
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = makeQueryOptions(
    getHiveAuditEventsQueryKey(hiveId),
    () => listLocalHiveAuditEvents(hiveId),
    options,
  ) as UseQueryOptions<
    Awaited<ReturnType<typeof listLocalHiveAuditEvents>>,
    TError,
    TData
  > & { queryKey: QueryKey };
  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  return { ...query, queryKey: queryOptions.queryKey };
}

export function useGetConditions<
  TData = Awaited<ReturnType<typeof getLocalConditions>>,
  TError = ErrorType<unknown>,
>(
  options?: LocalQueryOptions<Awaited<ReturnType<typeof getLocalConditions>>, TError>,
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const baseQueryOptions = makeQueryOptions(
    ["local", "conditions"],
    () => getLocalConditions(),
    options,
  ) as UseQueryOptions<
    Awaited<ReturnType<typeof getLocalConditions>>,
    TError,
    TData
  > & { queryKey: QueryKey };
  const queryOptions = {
    ...baseQueryOptions,
    staleTime: options?.query?.staleTime ?? 10 * 60 * 1000,
    refetchOnWindowFocus: options?.query?.refetchOnWindowFocus ?? false,
  };
  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  return { ...query, queryKey: queryOptions.queryKey };
}

export function useGetLearnContent<
  TData = Awaited<ReturnType<typeof getLocalLearnContent>>,
  TError = ErrorType<unknown>,
>(
  options?: LocalQueryOptions<Awaited<ReturnType<typeof getLocalLearnContent>>, TError>,
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = makeQueryOptions(["local", "learn"], () => getLocalLearnContent(), options) as UseQueryOptions<
    Awaited<ReturnType<typeof getLocalLearnContent>>,
    TError,
    TData
  > & { queryKey: QueryKey };
  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  return { ...query, queryKey: queryOptions.queryKey };
}

export function useGetBusinessOverview<
  TData = Awaited<ReturnType<typeof getLocalBusinessOverview>>,
  TError = ErrorType<unknown>,
>(
  options?: LocalQueryOptions<Awaited<ReturnType<typeof getLocalBusinessOverview>>, TError>,
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = makeQueryOptions(
    ["local", "business"],
    () => getLocalBusinessOverview(),
    options,
  ) as UseQueryOptions<
    Awaited<ReturnType<typeof getLocalBusinessOverview>>,
    TError,
    TData
  > & { queryKey: QueryKey };
  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & { queryKey: QueryKey };
  return { ...query, queryKey: queryOptions.queryKey };
}

export type {
  AuthUser,
  BusinessOverview,
  Conditions,
  Hive,
  HiveAuditEvent,
  HiveMember,
  InviteLink,
  LearnItem,
  NeighborhoodLog,
  Note,
  Photo,
  QueenRecord,
  Treatment,
  VoiceNote,
};
