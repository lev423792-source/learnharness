export type Forms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };
export type TranslationOf<T> = { [K in keyof T]: T[K] extends string ? string : Forms };
type Fields<S> = S extends `${string}{${infer Name}}${infer Rest}` ? Name | Fields<Rest> : never;
export type ArgumentsFor<T> = T extends string
	? [Fields<T>] extends [never] ? [] : [values: Record<Fields<T>, string | number>]
	: [values: { count: number }];
