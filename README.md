# Rick and Morty — Explorador de Episodios

Aplicación Angular 18 que consume la [Rick and Morty API](https://rickandmortyapi.com) para listar, filtrar y explorar episodios.

## Requisitos

- [Node.js 18+](https://nodejs.org/)
- Conexión a internet (API externa)

## Instalación

```bash
cd frontend
npm install
```

## Ejecución

```bash
cd frontend
npm start
```

Abrir `http://localhost:4200`

## Tests

```bash
cd frontend
npm test -- --watch=false --browsers=ChromeHeadless
```

## Build

```bash
cd frontend
npm run build
```

## Funcionalidades

- Listado de episodios con nombre, código y fecha de emisión
- Estados de carga, error y sin resultados
- Modal de detalle con personajes vinculados
- Búsqueda por nombre (parcial, case-insensitive)
- Filtro por temporada (extraída del código SxxExx)
- Ordenamiento por nombre o temporada (asc/desc)
- Paginación client-side (20 episodios por página)
- Combinación de filtros con lógica AND

## Decisiones técnicas

| Decisión | Justificación |
|----------|---------------|
| Angular 18 standalone | Cumple requisito Angular 14+; sin NgModules innecesarios |
| Lazy loading de rutas | `loadComponent` reduce el bundle inicial |
| Angular Material | Modal, inputs, paginador y diseño consistente |
| `HttpInterceptorFn` global | Errores HTTP formateados de forma uniforme |
| `shareReplay(1)` en carga paginada | Evita peticiones duplicadas ante múltiples suscripciones |
| `BehaviorSubject` en services | Sin NgRx; suficiente para una feature |
| Filtros y paginación client-side | API no filtra por temporada; ~51 episodios justifica carga completa |
| Animaciones con `@angular/animations` | Entrada escalonada de cards para mejor UX |
| Lógica en services | Sin lógica compleja en templates |

## Estructura

```text
frontend/src/app/
├── core/
│   ├── interceptors/    # ErrorInterceptor
│   └── services/        # EpisodeService, CharacterService
├── models/              # Interfaces tipadas
├── features/episodes/   # Listado, filtros, modal
└── shared/components/   # Loading, Error, Empty states
```
