# Changelog

Todos los cambios relevantes de este proyecto se documentan aquí.


## [2.5.0](https://github.com/amaneiro7/inventario-app-frontend-react-query/compare/v2.4.0...v2.5.0) (2026-12-26)

### Nuevas funcionalidades

* **imports:** implementar modulo de importacion masiva de equipos y alias ([d9a1d1c](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/d9a1d1c95f5778bb45c7fe91004ffb7699b37b77))

## [2.4.0](https://github.com/amaneiro7/inventario-app-frontend-react-query/compare/v2.4.0-rc.0...v2.4.0) (2026-12-26)

### Nuevas funcionalidades

* **auth:** agregar login LDAP con feature flag y vista Portal ([5ddb7ab](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/5ddb7ab4034bbe2a615c4fb557a631c976550218))
* **locations:** agregar vista tabla/tarjetas, ordenamiento, Google Maps y coordenadas en Site ([e389945](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/e38994557607dcf22df7b7e86941f4b078a3df5f))
* **navigation:** agregar barra de progreso de ruta, eliminar cascadas lazy y reforzar prefetch ([9ff4839](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/9ff4839fb1893938febd825a2f750ab422cc06c5))
* **table:** agregar indicador visual de busqueda y actualizacion en tablas y listados ([3581010](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/35810108924b1b22f537e207720087bfb59d9c70))
* **users:** integrar userType en empleados, usuarios y sesion ([d9abcef](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/d9abcefff8278f0912f24cd3de37f798e0f80bbc))

### Correcciones

* **dashboard:** eliminar encabezados duplicados, completar metadata y ajustar ancho de tablas en DashboardShipments ([ef2620e](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/ef2620e17b9ccd0a048118a36485e7fcfac08610))
* **input:** ocultar placeholder cuando el label flotante esta en reposo ([913f6cb](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/913f6cbca2810cb0ccee533f3102b93579f360a2))
* **signature:** hacer responsive el generador y autoescalar la vista previa sin alterar la exportacion ([d081271](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/d081271b5e210054ca1083fbe54c92070efb23d6))
* **ui:** corregir tipografia h6 y responsive en perfil de usuario ([922fc82](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/922fc82c8768f26795c5fd87cc866185c95213ca))

### Refactorización

* **catalogs:** consolidar repositorios DDD, purificar casos de uso y agregar tests en catalogos ([d753bea](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/d753bea4c738aae6bccaddb8e2a3817f471265a1))
* **entities:** completar migracion DDD estricto en control de acceso, modelos, envios, usuarios y configuracion ([f6111d2](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/f6111d229dec5738773b58e2b89af879df18639a))
* **entities:** consolidar repositorios DDD, purificar casos de uso y migrar mutaciones en entidades criticas ([2735e71](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/2735e718a24fb74f3df8ab66daf72170a1500abf))
* **knowledge-base:** extraer modales de vista previa, publicacion y verificacion ([a15d764](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/a15d7644ea7d888dd3e93293b3fad979c79bf59a))
* **software:** extraer modales de formulario y acciones de los paneles ([3139774](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/3139774c172359056bf5213f151fd863b6c7a36d))
* **support-formats:** extraer logica de pestanas a hooks dedicados y unificar valores por defecto del analista ([0b1300b](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/0b1300b94bcd98ea85b1efdf250f6212d2959447))
* **support-formats:** fragmentar UI de pestanas en subcomponentes reutilizables ([de4d6ee](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/de4d6ee50a5c45333ade169214a86dee2566f91a))
* **todo:** extraer hook de alcance compartido y fragmentar vistas y modales ([dc9abf9](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/dc9abf93bae5cf3ee3d53589d8526ddb2f58cbfd))
* **ui:** extraer tablas y campos base en KnowledgeBase, Software y TodoBulkModal ([1846c99](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/1846c998eb4700507730383d6b7abe8019ba1fcd))
* **ui:** fragmentar CommandPalette, Organigrama y Explorador de Ubicaciones ([88fc3d3](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/88fc3d3634217bc529306acd16dd4f889a0bd847))
* **ui:** fragmentar TicketManagementWorkspace y GlobalUptimeDashboard ([518af9c](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/518af9cc7a71e1a93fd5bdf1530c85d0f9c4984a))

### Mantenimiento

* **e2e:** ignorar carpetas de artefactos de Playwright en gitignore ([09a36e3](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/09a36e3de2c7ac094c2f28f3f9bc47e7de9bf5dc))

### Pruebas

* **e2e:** estabilizar mocks, validaciones de dominio y timeouts en suite Playwright ([f93f8ef](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/f93f8efc4f4142f86165e27de2846602d483a64c))

## [2.4.0-rc.0](https://github.com/amaneiro7/inventario-app-frontend-react-query/compare/v2.3.0...v2.4.0-rc.0) (2026-12-25)

### Nuevas funcionalidades

* **devices:** agregar lanzador UltraVNC (.vnc) con feature flag en detalle de equipo ([a679742](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/a6797424aacd7c81b5a06f0f083a5296c10992ce))
* **history:** agregar soporte contextual para eventos de TODO y SOFTWARE_PROFILE ([2ff8418](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/2ff84187cc75de1bdb79d4367c6d0d4c04f158e3))
* implementa auditoria y gestor de tickets ([90af0a5](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/90af0a52823d94d865f151921ea9a288dc9bb873))
* **knowledge-base:** agregar plantillas Markdown de guias de usuario por rol ([0487498](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/0487498a938c4bd88ed9fc5f5e1068ca405311a2))
* **location-explorer:** agregar explorador jerarquico de ubicaciones tipo System Center ([b9bca1f](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/b9bca1f103e19d0bddd233412d9d1ebc9cfa1915))
* **onboarding:** agregar guias interactivas diferidas con driver.js y menu contextual de ayuda ([e270faf](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/e270faf00f0a476b625e7d12f0bca6fc5b5b9abb))
* **onboarding:** agregar tours contextuales para envios, ubicaciones, catalogos, monitoreo, auditoria y fichas ([fb3ebec](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/fb3ebec71517ffd0cb62ecc14c2b79dc4300dd66))
* **onboarding:** agregar tours contextuales para historial, empleados y ficha de equipo ([9427f45](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/9427f453bd9b1bc30e03b1f4986801055236fa86))
* **onboarding:** agregar tours contextuales para organigrama, explorador, formulario de equipos y base de conocimiento ([7c9a9ce](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/7c9a9cece7b331a5bf2a5e5f10e1f67569838ab3))
* **organization-chart:** agregar organigrama empresarial por unidades y cargos ([10711ff](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/10711ff50f03123733d70368e3342d2c5f4e1aee))
* **organization-chart:** ordenar cargos y personal por jerarquia en el organigrama ([9c00ac5](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/9c00ac5624cf652f097315a26a39b082e5e0779c))
* se agregaron nuevos features para llevar inventario de software y manuales ([1feeef5](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/1feeef5f7ef14751e4f42f426cf391bd3fba70a1))
* se agrego catalogos para rutas que no tenian lista ([7b9755c](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/7b9755c908e94572031185231eab258acd417d4a))
* **software-profiles:** agregar perfiles estandar de software y cumplimiento por equipo ([8fba481](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/8fba481f8dacb3f4d58063bf3efc4ff3c8c3492e))
* **todos:** agregar modulo To-Do con tareas privadas, colas de equipo y lotes masivos ([00ecd8a](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/00ecd8a2e3762b4c543b86f96a127521b3b0077c))
* **todos:** aplicar alcance jerarquico por unidad, filtro ABAC en equipos y limite de 300 tareas por lote ([776f2bf](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/776f2bfabd118dde16b4aa643d4eb961b165e231))
* **todos:** integrar tareas contextuales en fichas de dispositivo, empleado y ubicacion ([7400fd0](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/7400fd016e94efee92616b5d94e378359e81ab00))

### Correcciones

* **combobox:** envolver SearchBar lazy de ListBox en Suspense para evitar suspension al montar ([5d2390b](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/5d2390bc275a676a83ea39e1de9e44d34a858c61))
* correccion de algunos errores de diseño ([77cc7e6](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/77cc7e6bd659dfb34d08a9abd695cac00ade2918))
* error en los input cuando son readonly no movia el el label flotante ([49fa385](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/49fa3853129b7db96ca8f5aa69866b6786ec29b7))
* **modal:** evitar desplazamiento horizontal al abrir Select o Dropdown dentro de dialogos ([c969d93](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/c969d933440ae910cdbe79be2ac8cbe3dca7c6fc))
* muestras de isFetchin and isLoading ([5300dbf](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/5300dbf30de374980706e249d365eba3de15c171))
* **navigation,todos:** evitar doble resaltado en catalogo de formularios y mejorar placeholders en To-Do ([8978d5b](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/8978d5b6aad0923eb5ba4d7ea92abfe17f42f6a7))
* refactor skeleton ([8215348](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/82153486f4f0620dd042b394ea5d467285deb6c5))
* **software:** corregir desplazamiento de Select en modales y agregar accion directa para aplicar perfil a equipo ([2d6a674](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/2d6a6741f83031c65420c7f3f3f249991f94cc13))
* **tables:** adaptar tablas y skeletons al ancho del sidebar con container queries y acciones sticky ([7dd5925](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/7dd5925a97800fca7d5cb3c60a26fb481b0e7817))

### Refactorización

* **brand:** consolidar repositorio DDD, purificar BrandCreator y migrar mutacion a React Query ([42d88b5](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/42d88b510fc440186942f79de14c13fecb524f7b))
* cambios en algunos botons por el de designsystem ([c075d2e](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/c075d2e6f7884112e6fe9de91476635cb71093f3))
* **knowledge-base:** migrar modulo a DDD estricto y promover manuales y errores conocidos a paginas de formulario ([fad7dd3](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/fad7dd3e6b390fbddb855ccb870c043570d07dd7))
* **lint:** resolver los 107 warnings de oxlint en todo el proyecto ([38b6236](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/38b623626ca112b8bace6038a545c9e5cd175d7c))
* **software:** migrar modulo software a DDD estricto y promover perfiles estandar a pagina de formulario ([6efe2de](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/6efe2def4c9b3197a5860eb1cc61c757c946a6ab))
* **todo:** migrar modulo todo a DDD estricto manteniendo modales contextuales ([8a1ea6f](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/8a1ea6f1b9a9d9eae5dbb4e2d90a70aa1fc64812))

### Pruebas

* **e2e:** ampliar suite Playwright E2E para formularios 409, To-Do ABAC, software, organigrama y driver.js ([bdcd515](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/bdcd51549d5b14288105ad690d6e94e820e87d89))
* **e2e:** configurar base de pruebas E2E con Playwright para flujos criticos ([0525a7a](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/0525a7a8be33656fff537a04813b6c9d40f43ce0))

## [2.3.0](https://github.com/amaneiro7/inventario-app-frontend-react-query/compare/v2.3.0-rc.0...v2.3.0) (2026-12-18)

### Nuevas funcionalidades

* add rest resize tables ([99bad86](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/99bad86b1dfaa51f9389754c0bc107242033b4b8))
* resize table y mejor visualizacion del layout ([da128ac](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/da128ace888eb05bc408847520a6d4d922de62ec))

## [2.3.0-rc.0](https://github.com/amaneiro7/inventario-app-frontend-react-query/compare/v2.2.0...v2.3.0-rc.0) (2026-12-17)

### Nuevas funcionalidades

* se implemento un buscador global ([8b07d89](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/8b07d89467b66d6c440b784fde84b125e1a91353))

## [2.2.0](https://github.com/amaneiro7/inventario-app-frontend-react-query/compare/v2.2.0-rc.2...v2.2.0) (2026-12-17)

### Correcciones

* correcion a la hora rellenar los datos en los formatos de impresion ([61abbdf](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/61abbdfb3bc607a466b22c676d027c12e7495d95))

## [2.2.0-rc.2](https://github.com/amaneiro7/inventario-app-frontend-react-query/compare/v2.2.0-rc.1...v2.2.0-rc.2) (2026-12-17)

### Correcciones

* errores al compilar en el dockerfile ([d913157](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/d9131579a3e5bc982474138663c54e7b5c5e1df5))

## [2.2.0-rc.1](https://github.com/amaneiro7/inventario-app-frontend-react-query/compare/v2.2.0-rc.0...v2.2.0-rc.1) (2026-12-16)

### Correcciones

* error csp in build html format ([0653cdc](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/0653cdc48626410022db3f4bb86d3eeb3e924966))

## 2.2.0-rc.0 (2026-12-16)

### Nuevas funcionalidades

* agregar formularios nuevos de soporte tecnico ([7fb1f46](https://github.com/amaneiro7/inventario-app-frontend-react-query/commit/7fb1f469a42f9ac38dafdebad474ecd6316811cd))
