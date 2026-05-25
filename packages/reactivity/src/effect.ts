// effect.ts

import {LinkNode, Sub} from "./system";

export class ReactiveEffect implements Sub {
    deps: LinkNode
    depsTail: LinkNode

    constructor(private fn: Function) {}

    run() {
        this.depsTail = undefined
        const prev = activeSub;
        setActiveSub(this)
        this.fn()
        setActiveSub(prev)
    }

    scheduler() {
        this.run()
    }
}

let activeSub: Sub
export function setActiveSub(sub: Sub) {
    activeSub = sub
}

export function getActiveSub() {
    return activeSub;
}

export function effect(fn: Function, options: {scheduler?: Function}) {
    const e = new ReactiveEffect(fn)
    e.run()
    Object.assign(e, options)
    const boundRun = () => e.run()
    boundRun.effect = e;
    return boundRun
}