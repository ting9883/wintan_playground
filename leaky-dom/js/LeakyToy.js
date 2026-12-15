/**
 * @name: LeakyToy(漏风的小玩具))
 * @Author: 36027
 * @Date: 2026/12/13 10:11
 * @Last Modified by: 2026/12/13 10:11
 * @des: 因为我还没看到到模块那一章，所以先这么搞，免得啥都搞完了，就没心情看书了
 */

/**
 * @typedef {{
 *     fn: Function,
 *     capture: Boolean
 * }} EventsType
 */
/**
 * @typedef {string | LeakyToy | Node | {
 *          tag: string | LeakyToy | Node,
 *          props?: Object,
 *          events?: EventsType | EventsType[]
 *          text?: string
 *          ref?: string,
 *          destroy?: Function
 *          children?: LeakyToyArgs | LeakyToyArgs[]
 *          tagType?: 'parent' | 'text'
 *     }} LeakyToyArgs
 */
/**
 * @type {Map<string, LeakyToy>}
 */
const LeakyToyMap = new Map();
/** 四处漏风简易操作Dom类 */
class LeakyToy {
    /** @type LeakyToyArgs */
    #args = {
        tag: 'div',
        props: {},
        events: [],
        text: '',
        destroy: () => {},
        children: [],
        tagType: ''
    };
    /** @type {Document | Text | Element | HTMLIFrameElement} */
    #dom
    /** @type {string[]} */
    #slotTag = ['div', 'ul', 'li', 'p', 'button', 'iframe', 'a', 'form', 'body', 'script', 'head', 'style'];
    /** @type {string[]} */
    #tag = ['img', 'link'];
    /** @type {Map<string, LeakyToy>} */
    #children = new Map();
    /** @type Boolean */
    #init = false;
    ref = ''
    tempChildren = [];
    /**
     * 构造函数
     * @param args {LeakyToyArgs} 参数配置
     */
    constructor(args) {
        this.#args = Object.assign(this.#args, args);
    }
    /**
     * @desc 构建dom
     * @returns LeakyToy
     */
    buildDom = () => {
        if (this.#init) {
            console.warnLog('秀逗了，我都创建过了');
            return this;
        }
        this.#init = true;
        const {tag, ref} = this.#args;
        if (!tag) {
            throw new Error('你想干啥？');
        }
        let tempRef;
        if (ref) {
            if (LeakyToyMap.has(ref)) {
                throw new Error(`小邋遢，你还记得在哪里用过ref=【${ref}】这个名字吗？赶紧改了`);
            }
            tempRef = ref;
        } else {
            tempRef = '小邋遢_' + Math.random().toString(36).slice(2, 8) + '_' + new Date().getTime();
        }
        this.ref = tempRef;
        LeakyToyMap.set(tempRef, this);
        if (tag instanceof Node) {
            this.#dom = tag
        } else if (this.#args.tagType === 'text' || (!this.#slotTag.includes(tag) && !this.#tag.includes(tag))) {
            this.#dom = document.createTextNode(tag.toString());
            return this;
        } else {
            this.#dom = document.createElement(tag);
        }
        if (this.#slotTag.includes(tag) || this.#tag.includes(tag)) {
            this.update(this.#args.props);
        }
        this.#args.events = Array.isArray(this.#args.events) ? this.#args.events : [this.#args.events];
        if (this.#args.events.length > 0) {
            for (const event of this.#args.events) {
                this.#addEvent(event);
            }
        }
        if (this.#slotTag.includes(tag)) {
            const text = this.#args.text || '';
            if (text.trim() !== '') {
                const textNode = {tag: text, tagType: 'text'};
                this.appendChild(textNode)
            }
        }
        this.tempChildren = Array.isArray(this.#args.children) ? this.#args.children : [this.#args.children];
        if (this.#args.tagType === 'parent') {
            if (this.tempChildren.length > 0) {
                this.appendChild(...this.tempChildren);
                this.tempChildren = [];
            }
        }
        return this
    }
    /**
     * 构建样式
     * @param styles {Record<string, string | number>} 样式对象
     */
    #buildStyle = (styles) => {
        for (const key of Object.keys(styles)) {
            let item = styles[key];
            const checkImportant = String(item).includes('!important')
            if (key === 'float' || key.includes('-') || checkImportant) {
                let priority = '';
                if (checkImportant) {
                    priority = 'important'
                    item = item.replace('!important', '').trim()
                }
                this.#dom.style.setProperty(key, item, priority);
                continue;
            }
            this.#dom.style[key] = item;
        }
    }
    /**
     * @desc 监听事件公共方法
     * @param callback {Function} 需要添加或移除的监听事件
     */
    #eventOperation = (callback = () => {}) => {
        if (!this.#args || !this.#dom) {
            return;
        }
        if (!this.#args.events || this.#args.events.length === 0) {
            return;
        }
        for (const event of this.#args.events) {
            const key = Object.keys(event)[0];
            let item = event[key];
            item = Array.isArray(item) ? item : [item];
            for (const itemChild of item) {
                callback(key, itemChild);
            }
        }
    }
    /** 添加监听事件 */
    #addEvent = () => {
        this.#eventOperation((key, item) => {
            this.#dom.addEventListener(key, item.fn, typeof item.capture === 'boolean' ? item.capture : false);
        });
    }
    /** 移除监听事件 */
    #removeEvent = () => {
        this.#eventOperation((key, item) => {
            this.#dom.removeEventListener(key, item.fn);
        });
    }
    /** 检查节点是否已被移除 */
    #checkDom() {
        if (!this.#args || !this.#dom) {
            throw new Error('我已经拜拜了，你找别人吧');
        }
    }
    /**
     * @desc 更新数据
     * @param props {Object} 需要更新的数据
     * @returns LeakyToy
     */
    update = (props) => {
        this.#checkDom();
        const propsEntries = Object.entries(props);
        if (propsEntries.length > 0) {
            for (const [key, item] of propsEntries) {
                if (key === 'style' && item) {
                    this.#buildStyle(item);
                    continue;
                }
                this.#dom.setAttribute(key, item.toString());
            }
        }
        this.#args.props = Object.assign(this.#args.props, props);
        return this;
    }
    /**
     * @desc 获取当前节点
     * @returns {Element | Text | Document}
     */
    getDocument = () => {
        this.#checkDom();
        const nodeName = this.#dom.nodeName.toLowerCase()
        if (nodeName === 'iframe' && this.#dom.contentWindow) {
            return this.#dom.contentWindow.document.body;
        }
        return this.#dom;
    }

    /**
     * @desc 添加子节点
     * @returns LeakyToy
     * @param args {string | Node | LeakyToy | LeakyToyArgs}
     */
    appendChild = (...args) => {
        this.#checkDom();
        if (args.length === 0) {
            console.warnLog('小可爱，你是不是忘了点啥？')
            return this;
        }
        const nodeName = this.#dom.nodeName.toLowerCase()
        if (!this.#slotTag.includes(nodeName)) {
            throw new Error('我不能添加子节点，你找别人吧')
        }
        const append = (node) => {
            if (nodeName === 'iframe') {
                if (!this.#dom.contentWindow) {
                    throw new Error('你得先把我挂到dom上，我才能添加子节点')
                }
            }
            this.getDocument().appendChild(node)
            return this;
        }
        const getNode = (dom) => {
            if (dom instanceof LeakyToy) {
                return dom;
            }
            const domIsStr = typeof dom === 'string'
            if (domIsStr && LeakyToyMap.has(dom)) {
                return LeakyToyMap.get(dom)
            }
            const args = domIsStr ? {tag: dom} : dom;
            return new LeakyToy(args).buildDom();
        }
        const childrenAppend = (node) => {
            let tempChildren = node.tempChildren;
            if (tempChildren.length > 0) {
                node.appendChild(...tempChildren);
                tempChildren = []
            }
        }
        if (args.length === 1) {
            const node = getNode(args[0]);
            this.#children.set(node.ref, node)
            const _this = append(node.getDocument());
            setTimeout(() => {
                childrenAppend(node);
            }, 0)
            return _this;
        }
        const fragment = document.createDocumentFragment();
        const temp = []
        for (const item of args) {
            const node = getNode(item);
            temp.push(node);
            this.#children.set(node.ref, node)
            fragment.appendChild(node.getDocument())
        }
        const _this = append(fragment);
        setTimeout(() => {
            for (const item of temp) {
                childrenAppend(item);
            }
        }, 0)
        return _this;
    }
    /**
     * @desc 移除子节点
     * @param child {string | LeakyToy} 子节点的ref值或子节点本身
     * @returns LeakyToy
     */
    removeChild = (child) => {
        const ref = child instanceof LeakyToy ? child.ref : child;
        this.#children.get(ref).destroy();
        this.#children.remove(ref);
        return this;
    }
    /**
     * 清空所有子节点
     * @returns LeakyToy
     */
    clearAllChildren = () => {
        for (const child of this.#children.values()) {
            child.destroy();
        }
        setTimeout(() => {
            this.#children.clear();
        }, 0)
        return this;
    }
    /**
     * @desc 获取子节点
     * @param ref {string} 子节点的ref值
     */
    getChild = (ref) => {
        return this.#children.get(ref);
    }
    /**
     * @desc 销毁
     * @returns LeakyToy
     */
    destroy = () =>  {
        this.#checkDom();
        try {
            if (this.#dom) {
                this.#removeEvent();
                if (this.#dom.contentWindow) {
                    this.#dom.src = 'about:blank';
                }
                for (const child of this.#children.values()) {
                    child.destroy();
                }
                this.#dom.remove();
                this.#args.destroy();
            }
        } catch (e) {
            throw e
        } finally {
            LeakyToyMap.delete(this.ref);
            this.#children.clear();
            this.#args = null;
            this.#dom = null;
        }
        return this
    }
}
/**
 * @desc 四处漏风简易操作Dom工厂函数
 * @param args {LeakyToyArgs} 参数配置
 * @returns {LeakyToy} 返回实例
 */
const leakyToy = (args) => {
    try {
        const argsIsString = typeof args === 'string';
        if (args === null || args === undefined || (argsIsString && args.trim() === '')) {
            throw new Error('你调用我又不传参，是想让我原地起飞吗？');
        }
        if (argsIsString && LeakyToyMap.has(args)) {
            return LeakyToyMap.get(args);
        }
        if (!argsIsString) {
            if (args instanceof LeakyToy) {
                return args;
            }
            if (args.tag instanceof LeakyToy) {
                return args.tag;
            }
            if (args instanceof Node) {
                return new LeakyToy({tag: args}).buildDom();
            }
        }
        return new LeakyToy(argsIsString ? {tag: args} : args).buildDom()
    } catch (e) {
        throw new Error(e)
    }
}

