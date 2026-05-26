// computed.ts

import {hasChanged, isObject} from "@vue/shared";
import {Dep, endTrack, link, LinkNode, propagate, startTrack, Sub} from "./system";
import {getActiveSub, setActiveSub} from "./effect";

interface Options {
    getter: Function
    setter: Function
}

export function computed(getterOrOptions: Options['getter'] | Options) {
    let getter: Options['getter']
    let setter: Options['setter']

    if (isObject(getterOrOptions)) {
        const options = getterOrOptions as Options
        getter = options.getter
        setter = options.setter
    } else {
        getter = getterOrOptions as Options['getter']
    }
    return new ComputedImpl(getter, setter)
}

export class ComputedImpl implements Dep, Sub {
    // 作为 Dep 的属性
    subsTail: LinkNode;
    subs: LinkNode;
    _value: any

    // 作为 Sub 的属性
    scheduler: () => void;
    depsTail: LinkNode;
    deps: LinkNode;
    tracking: boolean;

    // computed 自身的属性
    dirty: boolean = true // 代表脏不脏

    constructor(public fn: Function, private readonly setter: undefined | Function) {}

    update() {
        startTrack(this)
        const prev = getActiveSub();
        setActiveSub(this)
        try{
            const oldVal = this._value
            this._value = this.fn()
            return hasChanged(oldVal, this._value)
        } finally {
            setActiveSub(prev)
            endTrack(this)
            this.dirty = false
        }
    }
    get value() {
        if(!this.dirty) return this._value
        this.update()
        const activeSub = getActiveSub()
        if(activeSub) {
            link(this, activeSub)
        }
        return this._value
    }

    set value(newVal) {
        if(this.setter) {
            if(!hasChanged(newVal, this._value)) return;
            this._value = newVal
            propagate(this.subs)
        } else {
            console.warn('我是只读的，你没传递 setter 函数')
        }
    }

}