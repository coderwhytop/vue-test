// ref.ts

import { getActiveSub} from "./effect";
import {Dep, link, LinkNode, propagate, ReactiveFlags} from "./system";

export function ref(target: any) {
    return new RefImpl(target)
}

export class RefImpl implements Dep{
    [ReactiveFlags.IS_REF] = true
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

function trackRef(dep: Dep) {
    const activeSub = getActiveSub()
    if(activeSub) {
        // 收集链表依赖
        link(dep, activeSub)
    }
}

function triggerRef(dep: Dep) {
    // 触发链表依赖更新
    propagate(dep)
}