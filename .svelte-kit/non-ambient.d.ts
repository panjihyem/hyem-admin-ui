
// this file is generated — do not edit it


declare module "svelte/elements" {
	export interface HTMLAttributes<T> {
		'data-sveltekit-keepfocus'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-noscroll'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-preload-code'?:
			| true
			| ''
			| 'eager'
			| 'viewport'
			| 'hover'
			| 'tap'
			| 'off'
			| undefined
			| null;
		'data-sveltekit-preload-data'?: true | '' | 'hover' | 'tap' | 'off' | undefined | null;
		'data-sveltekit-reload'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-replacestate'?: true | '' | 'off' | undefined | null;
	}
}

export {};


declare module "$app/types" {
	type MatcherParam<M> = M extends (param : string) => param is (infer U extends string) ? U : string;

	export interface AppTypes {
		RouteId(): "/" | "/agents" | "/audit" | "/chat" | "/costs" | "/dashboard" | "/graph" | "/health" | "/integrations" | "/login" | "/logs" | "/mcp" | "/performance" | "/plugins" | "/providers" | "/routing" | "/security" | "/skills" | "/tools" | "/trace" | "/workflows";
		RouteParams(): {
			
		};
		LayoutParams(): {
			"/": Record<string, never>;
			"/agents": Record<string, never>;
			"/audit": Record<string, never>;
			"/chat": Record<string, never>;
			"/costs": Record<string, never>;
			"/dashboard": Record<string, never>;
			"/graph": Record<string, never>;
			"/health": Record<string, never>;
			"/integrations": Record<string, never>;
			"/login": Record<string, never>;
			"/logs": Record<string, never>;
			"/mcp": Record<string, never>;
			"/performance": Record<string, never>;
			"/plugins": Record<string, never>;
			"/providers": Record<string, never>;
			"/routing": Record<string, never>;
			"/security": Record<string, never>;
			"/skills": Record<string, never>;
			"/tools": Record<string, never>;
			"/trace": Record<string, never>;
			"/workflows": Record<string, never>
		};
		Pathname(): "/" | "/agents" | "/audit" | "/chat" | "/costs" | "/dashboard" | "/graph" | "/health" | "/integrations" | "/login" | "/logs" | "/mcp" | "/performance" | "/plugins" | "/providers" | "/routing" | "/security" | "/skills" | "/tools" | "/trace" | "/workflows";
		ResolvedPathname(): `${"" | `/${string}`}${ReturnType<AppTypes['Pathname']>}`;
		Asset(): string & {};
	}
}