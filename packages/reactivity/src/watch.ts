// watch.ts

import {ReactiveEffect} from "./effect";
import {isRef} from "./ref";
import {isReactive} from "./reactive";
import {isFunction, isObject} from "@vue/shared";

interface Options {
    deep?: number | boolean
    once?: boolean
    immediate?: boolean
}

type Cb = (newVal: any, oldVal: any, onCleanup: Function) => void

export function watch(source: any, cb: Cb, options?: Options) {
    let {deep, once, immediate} = options || {}

    // 模拟了一个 effect fn, 内部有访问响应式属性
    let fn: Function
    let oldVal: any

    if(isRef(source)) {
        fn = () => source.value // 之前的 fn ，也是利用访问 .value 触发了 effect 收集依赖
    } else if(isFunction(source)) {
        fn = source
    } else if(isReactive(source)) {
        // source 为 reactive 时，不传也默认深度监听
        fn = () => source
        if(deep === undefined) deep = true
    }

    if(deep) {
        const depth = deep === true ? Infinity : deep // 归一为数字
        const temp = fn;
        // deep 时，无论是 ref 嵌套对象
        // 还是 reactive 都可以用 deepVisitKey 深度劫持属性
        fn = () => deepVisitKey(temp(), depth)
    }

    let cleanup: Function
    const onCleanup = (cleanCb: Function) => {
        // 这个逻辑外部怎么用无所谓，我们就是执行用户传递的 cb
        if(cleanup) cleanup()
        cleanup = cleanCb
    }

    // 实现一个调度器，让 effect 除了首次收集依赖外，变更时执行它
    const scheduler = () => {
        const newVal = e.run()
        cb(newVal, oldVal, onCleanup)
        oldVal = newVal
        if(once) clean()
    }

    function clean() {
        e.clean()
    }

    const e = new ReactiveEffect(fn)
    if(immediate) {
        scheduler()
    }
    oldVal = e.run(); // 初始化收集一次依赖
    e.scheduler = scheduler

    return clean;
}

function deepVisitKey(obj: any, depth: number, seen = new Set()) {
    if(!isObject(obj) || depth === 0 || seen.has(obj)) return obj;
    seen.add(obj)
    depth--;
    for(const key in obj) {
        deepVisitKey(obj[key], depth, seen)
    }
    return obj;
}