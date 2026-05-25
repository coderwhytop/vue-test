// ref.ts

import {getActiveSub} from "./effect";
import {link, LinkNode, propagate} from "./system";

export function ref(target: any) {
    return new RefImpl(target)
}

export class RefImpl {
    subs: LinkNode
    subsTail: LinkNode

    constructor(public _value) {}

    get value() {
        trackRef(this)
        return this._value;
    }

    set value(newVal) {
        this._value = newVal
        triggerRef(this)
    }
}

function trackRef(dep: RefImpl) {
    const activeSub = getActiveSub()
    if(activeSub) {
        // 收集链表依赖
        link(dep, activeSub)
    }
}

function triggerRef(dep: RefImpl) {
    // 触发链表依赖更新
    propagate(dep)
}