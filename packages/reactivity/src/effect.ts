// effect.ts

import {endTrack, LinkNode, startTrack, Sub} from "./system";

export class ReactiveEffect implements Sub {
    deps: LinkNode
    depsTail: LinkNode
    tracking = false

    // ReactiveEffect 自身的属性
    isActive = true

    constructor(private readonly fn: Function) {}

    run() {
        if(!this.isActive) return this.fn() // 如果状态为否，当普通函数执行，不用收集依赖
        startTrack(this)
        const prev = activeSub;
        setActiveSub(this)
        try {
            return this.fn()
        } finally {
            setActiveSub(prev)
            endTrack(this)
        }
    }

    scheduler() {
        this.run()
    }
    clean() {
        if(this.isActive) {
            startTrack(this)
            endTrack(this)
            this.isActive = false
        }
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