# Changelog

Todos los cambios relevantes de este proyecto se documentan aquí.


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
