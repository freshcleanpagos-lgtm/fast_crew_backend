# Fast Crew Backend Architecture

## Goal
Keep the backend modular, testable, and easy to evolve by business domain.

## Base Structure

```txt
src/
  main.ts
  app.module.ts
  modules/
    health/
      domain/
      application/
      presentation/
      health.module.ts
    auth/
    users/
    requests/
    negotiations/
    chat/
    notifications/
    wallet/
    files/
  core/
  infrastructure/
  shared/
```

## Layer Rules

- `domain/`: entities, value objects, business rules (no Nest, no DB, no HTTP).
- `application/`: use cases and interfaces/ports used by domain flows.
- `presentation/`: controllers, DTOs, guards, pipes for HTTP/WebSocket.
- `infrastructure/`: adapters for DB, S3, email, cache, queues.
- `shared/`: cross-module utilities, constants, base DTOs.

## Dependency Direction

- `presentation -> application -> domain`
- `infrastructure -> application/domain` via interfaces
- `domain` never depends on `infrastructure` or framework details.

## Naming Conventions

- Use case: `verb-noun.use-case.ts` (`create-request.use-case.ts`)
- Controller: `*.controller.ts`
- DTO: `*.dto.ts`
- Module: `*.module.ts`
- Port/interface: `*.port.ts` inside `application/ports`

## First Domain Modules to Create

1. `auth`
2. `users`
3. `files` (S3 metadata + signed URLs)
4. `requests` (customer service requests)
5. `negotiations`
6. `wallet`
7. `chat`
8. `notifications`

