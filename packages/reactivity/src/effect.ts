// effect.ts

let activeSub: ReactiveEffect
export function setActiveSub(sub: ReactiveEffect) {
    activeSub = sub
}

export function getActiveSub() {
    return activeSub;
}

export class ReactiveEffect {
    constructor(public fn: Function) {}

    run() {
        const prev = activeSub;
        setActiveSub(this)
        this.fn()
        activeSub = prev
    }

    scheduler() {
        this.run()
    }
}

export function effect(fn: Function, options: {scheduler?: Function}) {
    const e = new ReactiveEffect(fn)
    e.run()
    Object.assign(e, options)
    const boundRun = () => e.run()
    boundRun.effect = e;
    return boundRun
}