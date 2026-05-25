// system.ts

export class LinkNode {
    sub: Sub
    prevSub: LinkNode
    nextSub: LinkNode

    // 反向溯源到 dep 的属性
    dep: Dep
    nextDep: LinkNode

    constructor(sub: LinkNode['sub'], dep: LinkNode['dep']) {
        this.sub = sub
        this.dep = dep
    }
}

export interface Sub {
    scheduler: () => void
    depsTail: LinkNode
    deps: LinkNode
}

export interface Dep {
    subsTail: LinkNode
    subs: LinkNode
}

export function link(dep: Dep, sub: Sub) {
    const currentDep = sub.depsTail
    if(currentDep === undefined) {
        if(sub.deps?.dep === dep) {
            sub.depsTail = sub.deps
            return
        }
    } else if(currentDep) {
        // 复用尾节点
        if(currentDep.nextDep?.dep === dep) {
            sub.depsTail = currentDep.nextDep;
            return;
        }
    }
    const newNode = new LinkNode(sub, dep)
    if(dep.subsTail) {
        newNode.prevSub = dep.subsTail
        dep.subsTail.nextSub = newNode
        dep.subsTail = newNode
    } else {
        dep.subsTail = dep.subs = newNode
    }

    if(sub.depsTail) {
        sub.depsTail.nextDep = newNode
        sub.depsTail = newNode
    } else {
        sub.deps = sub.depsTail = newNode
    }
}

export function propagate(dep: Dep) {
    let link = dep.subs
    const effects: Sub[] = []
    while (link) {
        effects.push(link.sub)
        link = link.nextSub;
    }
    effects.forEach(effect => effect.scheduler())
}