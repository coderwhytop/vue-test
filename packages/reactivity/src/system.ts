export class LinkNode {
    sub: Function
    prevSub: LinkNode
    nextSub: LinkNode

    constructor(sub: LinkNode['sub']) {
        this.sub = sub
    }
}
