// system.ts

import {ComputedImpl} from "./computed";

export class LinkNode {
    sub: Sub
    prevSub: LinkNode
    nextSub: LinkNode

    // 反向溯源到 dep 的属性
    dep: Dep
    nextDep: LinkNode

    constructor(sub: LinkNode['sub'], dep: LinkNode['dep'], nextDep: LinkNode['nextDep']) {
        this.sub = sub
        this.dep = dep
        this.nextDep = nextDep
    }
}

export enum ReactiveFlags {
    IS_REF="__v_Ref"
}

export interface Sub {
    scheduler: () => void
    depsTail: LinkNode
    deps: LinkNode
    tracking: boolean
}

export interface Dep {
    subsTail: LinkNode
    subs: LinkNode
}

export function startTrack(sub: Sub) {
    sub.depsTail = undefined
    sub.tracking = true;
}

export function endTrack(sub: Sub) {
    sub.tracking = false
    const depsTail = sub.depsTail
    if(depsTail) {
        if(depsTail.nextDep) {
            // console.log('该清除了')
            clearTracking(depsTail.nextDep)
            depsTail.nextDep = undefined
        }
    } else if(sub.deps) {
        // console.log('应该从头全部清除')
        clearTracking(sub.deps)
        sub.deps = undefined
    }
}

export function clearTracking(link: LinkNode) {
    while (link) {
        let {dep, nextDep, nextSub, prevSub} = link

        if(nextSub) {
            // 下一个节点有，移除指针
            nextSub.prevSub = prevSub
            link.nextSub = undefined
        } else {
            // 下一个节点没有，说明尾节点,直接清除 dep 的尾节点
            dep.subsTail = undefined
        }

        if(prevSub) {
            // 上一个节点有，移除指针
            prevSub.nextSub = nextSub
            link.prevSub = undefined
        } else {
            // 上一个节点没有，说明头节点,直接清除 dep 的头节点
            dep.subs = undefined
        }

        // 遍历下一轮
        link = nextDep;
    }
}

export function link(dep: Dep, sub: Sub) {
    const currentDep = sub.depsTail
    const next = currentDep === undefined ? sub.deps : currentDep.nextDep
    if(next?.dep === dep) {
        sub.depsTail = next
        return;
    }

    const newNode = new LinkNode(sub, dep, next)
    if(dep.subsTail) {
        newNode.prevSub = dep.subsTail
        dep.subsTail.nextSub = newNode
        dep.subsTail = newNode
    } else {
        dep.subsTail = dep.subs = newNode
    }

    if(sub.depsTail) {
        sub.depsTail.nextDep = newNode
        sub.depsTail = newNode
    } else {
        sub.deps = sub.depsTail = newNode
    }
}

function processComputedUpdate(computed: ComputedImpl) {
    const update = computed.update()
    if(update) {
        propagate(computed.subs)
    }
}

// 同一轮更新里，同一个 effect 只调度一次（对齐 Vue queueJob 去重）
const effectSet = new Set<Sub>()
let isFlushPending = false

function queueEffect(sub: Sub) {
    effectSet.add(sub)
    if (!isFlushPending) {
        isFlushPending = true
        queueMicrotask(() => {
            isFlushPending = false
            const subs = [...effectSet]
            effectSet.clear()
            subs.forEach(sub => sub.scheduler())
        })
    }
}

export function propagate(subs: LinkNode) {
    let link = subs
    while (link) {
        const sub = link.sub
        if(!sub.tracking) {
            if('update' in sub) {
                const computed = sub as ComputedImpl
                processComputedUpdate(computed)
            } else {
                queueEffect(sub)
            }
        }
        link = link.nextSub;
    }
}