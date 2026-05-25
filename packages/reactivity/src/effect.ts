export let activeSub: Function | undefined

export function effect(fn) {
    activeSub = fn
    fn()
    activeSub = undefined
}