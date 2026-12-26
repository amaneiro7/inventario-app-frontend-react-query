/// <reference types="vite/client" />

interface ImportMetaEnv {
	readonly VITE_URL_API?: string
	readonly VITE_TITLE_LOGO?: string
	readonly VITE_NAV_LAYOUT?: 'glpi' | 'legacy'
	readonly VITE_ENABLE_TICKETS?: string
	readonly VITE_ENABLE_TICKETS_MODULE?: string
	readonly VITE_ENABLE_ULTRAVNC?: string
	readonly VITE_ENABLE_LDAP_LOGIN?: string
}

interface ImportMeta {
	readonly env: ImportMetaEnv
}
