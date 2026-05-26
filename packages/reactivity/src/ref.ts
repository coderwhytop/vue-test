// ref.ts

import { getActiveSub} from "./effect";
import {Dep, link, LinkNode, propagate, ReactiveFlags} from "./system";
import {hasChanged, isObject} from "@vue/shared";
import {reactive} from "./reactive";

export function ref(target: any) {
    return new RefImpl(target)
}

export class RefImpl implements Dep{
    [ReactiveFlags.IS_REF] = true
    subs: LinkNode
    subsTail: LinkNode
    _value: any

    constructor(val: any) {
        this._value = isObject(val) ? reactive(val) : val
    }

    get value() {
        trackRef(this)
        return this._value;
    }

    set value(newVal) {
        if(!hasChanged(newVal, this._value)) return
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
    propagate(dep.subs)
}
export function isRef(target: Dep) {
    if(!isObject(target)) return false
    if(target[ReactiveFlags.IS_REF]) return true
}