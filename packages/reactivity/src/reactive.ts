// reactive.ts

import {hasChanged, isObject} from "@vue/shared";
import {Dep, link, LinkNode, propagate} from "./system";
import {getActiveSub} from "./effect";
import {isRef} from "./ref";

export function reactive(target: any) {
    if (!isObject(target)) return target
    if(proxySet.has(target)) return target
    const existProxy = proxyMap.get(target)
    if(existProxy) return existProxy
    const proxy = new Proxy(target, {
        get(target: any, p: string | symbol, receiver: any): any {
            const newVal = Reflect.get(target, p, receiver)
            if(isRef(newVal)) return newVal.value; // 让 ref 自身去收集
            track(target, p) // 细节：每层对象自身需要 track
            if(isObject(newVal)) return reactive(newVal)
            return newVal
        },
        // set 中要单独处理数组
        set(target: any, p: string | symbol, newValue: any, receiver: any): boolean {
            const oldVal = target[p]
            if(isRef(oldVal) && !isRef(newValue)) {
                oldVal.value = newValue // 触发 ref 的响应式，交给 ref 自身处理
                return true;
            }
            if(!hasChanged(oldVal, newValue)) return true
            // set 之前拿到旧的 length
            const targetIsArray = Array.isArray(target)
            const oldLength = targetIsArray ? target.length : 0
            Reflect.set(target, p, newValue, receiver)
            // set 之后拿到新的 length
            const newLength = targetIsArray ? target.length : 0
            if (targetIsArray && newLength !== oldLength) {
                trigger(target, 'length')
            } else {
                trigger(target, p)
            }
            return true;
        }
    })
    proxyMap.set(target, proxy)
    proxySet.add(proxy)
    return proxy
}

// 缓存目标对象和代理后的值，直接返回代理后的值
const proxyMap = new WeakMap()

// 直接缓存 已经是代理对象，返回代理对象
const proxySet = new WeakSet()

class DepImpl implements Dep {
    subsTail: LinkNode;
    subs: LinkNode;
}

export function isReactive(target: any) {
    return proxySet.has(target)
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
    let depsMap = targetMap.get(target)
    if(!depsMap) {
        depsMap = new Map()
        targetMap.set(target, depsMap)
    }
    let dep = depsMap.get(p)
    if(!dep) {
        dep = new DepImpl() // 这里自动会有 value 属性 的 getter 和 setter
        depsMap.set(p, dep)
    }
    const activeSub = getActiveSub()
    activeSub && link(dep, activeSub)
}

function trigger(target: any, p: symbol | string) {
    const depsMap = targetMap.get(target)
    if(!depsMap) return

    // 数组的处理：
    const targetIsArray = Array.isArray(target)

    const ARRAY_LENGTH = 'length'
    if(targetIsArray && p === ARRAY_LENGTH) {
        const length = target.length
        for(const [depKey, dep] of depsMap.entries()) {
            if(depKey >= length || depKey === ARRAY_LENGTH) propagate(dep.subs)
        }
        return; // 数组的自行处理了
    }

    const dep = depsMap.get(p)
    if(!dep) return;
    propagate(dep.subs)
}
