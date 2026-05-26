// watch.ts

/** watch @param
 * source: any
 * cb: (newVal, oldVal) => void
 * options? : {
 *     depth?: number | boolean
 *
 * }
 *
 * watch @return
 * clean: () => void
 * */
import {ReactiveEffect} from "./effect";

interface Options {
    depth?: number | boolean
    once?: boolean
    immediate?: boolean
}

type Cb = (newVal: any, oldVal: any) => void

export function watch(source: any, cb: Cb, options?: Options) {
    let {depth, once, immediate} = options || {}

    // 模拟了一个 effect fn, 内部有访问响应式属性
    let fn = () => source.value
    let oldVal: any

    // 实现一个调度器，让 effect 除了首次收集依赖外，变更时执行它
    const scheduler = () => {
        const newVal = e.run()
        cb(newVal, oldVal)
        oldVal = newVal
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

    if(once) clean()

    return clean;
}