// system.ts

import {RefImpl} from "./ref";
import { ReactiveEffect} from "./effect";

export class LinkNode {
    sub: ReactiveEffect
    prevSub: LinkNode
    nextSub: LinkNode

    constructor(sub: LinkNode['sub']) {
        this.sub = sub
    }
}

export function link(dep: RefImpl, sub: ReactiveEffect) {
    const newNode = new LinkNode(sub)
    if(dep.subsTail) {
        newNode.prevSub = dep.subsTail
        dep.subsTail.nextSub = newNode
        dep.subsTail = newNode
    } else {
        dep.subsTail = dep.subs = newNode
    }
}

export function propagate(dep: RefImpl) {
    let link = dep.subs
    const effects: ReactiveEffect[] = []
    while (link) {
        effects.push(link.sub)
        link = link.nextSub;
    }
    effects.forEach(effect => effect.scheduler())
}