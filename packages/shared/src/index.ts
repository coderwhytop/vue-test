// shared.ts

export function isObject(target: any) {
    return typeof target === 'object' && target !== null
}

export function hasChanged(v1: any, v2: any) {
    return !Object.is(v1, v2)
}