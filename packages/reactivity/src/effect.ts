// effect.ts

import {endTrack, LinkNode, startTrack, Sub} from "./system";

export class ReactiveEffect implements Sub {
    deps: LinkNode
    depsTail: LinkNode
    tracking = false

    constructor(private readonly fn: Function) {}

    run() {
        startTrack(this)
        const prev = activeSub;
        setActiveSub(this)
        this.fn()
        setActiveSub(prev)
        endTrack(this)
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