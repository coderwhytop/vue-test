import {activeSub} from "./effect";

export function ref(target: any) {
    return new RefImpl(target)
}

class RefImpl {
    subs: Function | undefined
    constructor(public _value) {}

    get value() {
        if(activeSub) {
            this.subs = activeSub
        }
        return this._value;
    }

    set value(newVal) {
        this._value = newVal
        this.subs?.()
    }
}