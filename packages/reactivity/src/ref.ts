import {activeSub} from "./effect";
import {LinkNode} from "./system";

export function ref(target: any) {
    return new RefImpl(target)
}

class RefImpl {
    subs: LinkNode
    subsTail: LinkNode

    constructor(public _value) {}

    get value() {
        if(activeSub) {
            trackRef(this)
        }
        return this._value;
    }

    set value(newVal) {
        this._value = newVal
        triggerRef(this)
    }
}

function trackRef(dep: RefImpl) {
    const newNode = new LinkNode(activeSub)
    // 收集链表依赖
    if(dep.subsTail) {
        newNode.prevSub = dep.subsTail
        dep.subsTail.nextSub = newNode
        dep.subsTail = newNode
    } else {
        dep.subsTail = dep.subs = newNode
    }
}

function triggerRef(dep: RefImpl) {
    // 触发链表依赖更新
    let link = dep.subs
    const effects = []
    while (link) {
        effects.push(link.sub)
        link = link.nextSub;
    }
    effects.forEach(effect => effect())
}