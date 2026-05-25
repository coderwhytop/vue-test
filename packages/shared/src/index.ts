export function isObject(target: any) {
    return typeof target === 'function' && target !== null
}