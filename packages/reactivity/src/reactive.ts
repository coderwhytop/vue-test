// reactive.ts

import {isObject} from "@vue/shared";
import {Dep, link, LinkNode, propagate} from "./system";
import {getActiveSub} from "./effect";

export function reactive(target: any) {
    if (!isObject(target)) return target
    const proxy = new Proxy(target, {
        get(target: any, p: string | symbol, receiver: any): any {
            const newVal = Reflect.get(target, p)
            track(target, p)
            return newVal
        },
        set(target: any, p: string | symbol, newValue: any, receiver: any): boolean {
            Reflect.set(target, p, newValue)
            trigger(target, p)
            return true;
        }
    })
    return proxy
}

class DepImpl implements Dep {
    subsTail: LinkNode;
    subs: LinkNode;
}

const targetMap = new WeakMap()
/**
 * target : { count : 0 }
 *
 * {
 *     target: {
 *         count: new DepImpl
 *     }
 * }
 * */
function track(target: any, p: symbol | string) {
    let map = targetMap.get(target)
    if(!map) {
        map = new Map()
        targetMap.set(target, map)
    }
    let dep = map.get(p)
    if(!dep) {
        dep = new DepImpl() // 这里自动会有 value 属性 的 getter 和 setter
        map.set(p, dep)
    }
    const activeSub = getActiveSub()
    activeSub && link(dep, activeSub)
}

function trigger(target: any, p: symbol | string) {
    const map = targetMap.get(target)
    if(!map) return
    const dep = map.get(p)
    if(!dep) return;
    propagate(dep)
}
