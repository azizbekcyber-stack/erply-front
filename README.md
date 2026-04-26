# `src/api/` — Qatra ERP integration layer

This folder is the **only** place that knows about HTTP, axios, tokens, or
TanStack Query. Pages and components stay UI-only and import hooks from here.

## Layer responsibilities

```
src/api/
├── api.ts              ← single axios instance, interceptors, token storage
├── QueryProvider.tsx   ← QueryClient + Devtools, mounted at app root
├── types/              ← TypeScript mirror of the Qatra ERP contract
│   ├── common.types.ts
│   ├── auth.types.ts
│   ├── factory.types.ts
│   ├── workOrder.types.ts
│   ├── cost.types.ts
│   ├── defect.types.ts
│   ├── kpi.types.ts
│   └── index.ts        (barrel — import from here)
├── services/           ← pure async functions, no React
│   ├── auth.service.ts
│   ├── factory.service.ts
│   ├── workOrder.service.ts
│   ├── cost.service.ts
│   ├── defect.service.ts
│   ├── kpi.service.ts
│   └── upload.service.ts
├── hooks/              ← TanStack Query wrappers + key factories
│   ├── useAuthQuery.ts
│   ├── useFactoryQuery.ts
│   ├── useWorkOrderQuery.ts
│   ├── useCostQuery.ts
│   ├── useDefectQuery.ts
│   ├── useKpiQuery.ts
│   └── useUploadQuery.ts
└── index.ts            ← public barrel; components import from here
```

| File / folder         | Knows about React? | Knows about axios? | Knows about token storage? |
| --------------------- | :----------------: | :----------------: | :------------------------: |
| `api.ts`              |        no          |       **yes**      |          **yes**           |
| `types/`              |        no          |        no          |            no              |
| `services/`           |        no          |       **yes**      |   only `auth.service`      |
| `hooks/`              |       **yes**      |        no          |            no              |
| `QueryProvider.tsx`   |       **yes**      |        no          |            no              |

## Data structure is the contract

Types in `api/types/` mirror the integration guide **exactly** — same field
names, same casing, same nullability. Don't invent fields, don't rename keys.
If the backend says `factoryId: number | null`, the type is
`factoryId: number | null`, not `factoryId?: number`.

Optionality vs nullability:
- `field?: T` — the key may be absent on the request payload (e.g. an optional
  upsert field).
- `field: T | null` — the key is always present on the response, but may be
  `null` (e.g. a not-yet-assigned `factoryId`).

## How a request flows

1. **Component** calls a hook from `api/hooks/` (e.g. `useKpiSummaryQuery`).
2. **Hook** invokes the matching `service` function and wraps it with
   `useQuery` / `useMutation`.
3. **Service** uses the axios instance from `api.ts`. The response interceptor
   unwraps the `{ success, data, … }` envelope and throws an `ApiError` on
   `success: false`. So services receive the **inner** typed payload directly.
4. **Token + 401** are handled centrally:
   - request interceptor injects `Authorization: Bearer <token>`
   - on 401 → token cleared and `setUnauthorizedHandler` callback fires
     (the AuthContext registers a React-Router `navigate('/login')`)

## Using a hook in a page

Every page that touches server data must:

1. Read with `useXxxQuery` (no raw `fetch` / `axios` / `useEffect`+`useState`).
2. Mutate with `useXxxMutation`. The mutation's `onSuccess` invalidates the
   right query keys — never call `refetch()` manually.
3. Render explicit branches for `isError` / `isLoading` / empty / data.
4. Use the shared `<ErrorState onRetry={…} />`, `<LoadingState />`, and
   `<EmptyState />` components from `app/components/ui/data-state.tsx`.

```tsx
const ordersQuery = useWorkOrdersByFactoryQuery(factoryId);

if (ordersQuery.isError) {
  return (
    <ErrorState
      title="Failed to load work orders"
      message={(ordersQuery.error as Error)?.message}
      onRetry={() => void ordersQuery.refetch()}
    />
  );
}
if (ordersQuery.isLoading) return <LoadingState />;
if ((ordersQuery.data ?? []).length === 0) {
  return <EmptyState title="No work orders yet" />;
}
return <Board orders={ordersQuery.data} />;
```

## Query keys

Each hook file exports a `xxxKeys` factory with hierarchical tuples so
mutations can invalidate the smallest correct slice:

```ts
export const workOrderKeys = {
  all: ['workOrders'] as const,
  detail: (id: number) => [...workOrderKeys.all, 'detail', id] as const,
  byFactory: (factoryId: number) =>
    [...workOrderKeys.all, 'factory', factoryId] as const,
  activeByFactory: (factoryId: number) =>
    [...workOrderKeys.all, 'factory', factoryId, 'active'] as const,
};
```

When extending: add a new entry to the `keys` factory, write the service
function, then the hook — keys live next to the hooks, never inline in pages.

## File uploads (multipart)

Uploads use a different content type from the rest of the API. The pattern:

```ts
// service: build FormData and clear the default Content-Type so axios picks
// the multipart boundary for us.
const form = new FormData();
form.append("file", file);
const { data } = await api.post<UploadResponse>("/uploads/defects", form, {
  headers: { "Content-Type": undefined as unknown as string },
});
```

The hook is a plain `useMutation` (no key factory — there's nothing to
invalidate). After a successful upload, store the returned `photoUrl` on the
parent resource (e.g. as `DefectCreateRequest.photoUrl`) before saving:

```tsx
const upload = useUploadDefectPhotoMutation();
upload.mutate(file, {
  onSuccess: (res) => setForm((f) => ({ ...f, photoUrl: res.photoUrl })),
});
```

The same pattern applies to `auth.service.register`, which posts the
registration payload as form-data per spec §6.1.

## Configuration

`api.ts` reads `import.meta.env.VITE_API_URL`. Set it in `.env.local`:

```
VITE_API_URL=http://localhost:8080/api/v1
```

If unset, it falls back to the development backend URL above.

## Strict rules

1. Components import **only** from `api/hooks/` (or types from `api/`) —
   never call axios or fetch directly.
2. No `any` anywhere. The integration guide is the contract.
3. No `useEffect` + `useState` for server data — every load uses TanStack
   Query.
4. Mutations invalidate query keys; they don't call `refetch()` manually.
5. Token I/O lives only in `api.ts`. Even `auth.service` only uses the
   helpers exported from `api.ts`; nothing else touches `localStorage`.
6. `services/` stay React-free so they remain callable from any context
   (server components, future tests, scripts, etc.).
