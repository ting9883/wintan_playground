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
    #slotTag = ['div', 'ul', 'li', 'p', 'button', 'iframe', 'a', 'form', 'body', 'script', 'head', 'style', 'b', 'span', 'i', 'del'];
    #defaultTag = ['body', 'head'];
    /** @type {string[]} */
    #tag = ['img', 'link'];
    /** @type {Map<string, LeakyToy>} */
    #children = new Map();
    /** @type Boolean */
    #init = false;
    #props = new Map();
    ref = ''
    tempChildren = [];
    /**
     * 构造函数
     * @param {LeakyToyArgs} args 参数配置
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
        let tagName;
        if (tag instanceof Node) {
            this.#dom = tag
            tagName = this.#dom.nodeName.toLowerCase()
        } else if (this.#args.tagType === 'text' || (!this.#slotTag.includes(tag) && !this.#tag.includes(tag))) {
            this.#dom = document.createTextNode(tag.toString());
        } else {
            this.#dom = this.#defaultTag.includes(tag) ? document[tag] : document.createElement(tag);
            tagName = tag;
        }
        let tempRef;
        if (!(tagName && this.#defaultTag.includes(tagName)) || !tagName) {
            if (ref) {
                if (LeakyToyMap.has(ref)) {
                    throw new Error(`小邋遢，你还记得在哪里用过ref=【${ref}】这个名字吗？赶紧改了`);
                }
                tempRef = ref;
                this.#args.ref = ''
            } else {
                tempRef = '小邋遢_' + Math.random().toString(36).slice(2, 8) + '_' + new Date().getTime();
            }
            this.ref = tempRef;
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
        if (this.#args.props) {
            this.#args.props = null;
        }
        if (tempRef) {
            LeakyToyMap.set(tempRef, this);
        }
        return this;
    }
    /**
     * 构建样式
     * @param {Record<string, string | number>} styles 样式对象
     */
    #buildStyle = (styles) => {
        if (!(this.#props.get('style') instanceof Map)) {
            this.#props.set('style', new Map());
        }
        for (const key of Object.keys(styles)) {
            let item = styles[key];
            if (!item && item !== 0) {
                continue;
            }
            const checkImportant = String(item).includes('!important')
            let priority = '';
            if (checkImportant) {
                priority = 'important'
                item = item.replace('!important', '').trim()
            }
            let newKey = this.#styleFormat(key)
            this.#dom.style.setProperty(newKey, item, priority);
            this.#props.get('style').set(newKey, styles[key]);
        }
    }
    #styleFormat = (key) => key.replace(/[A-Z]/g, m => `-${m.toLowerCase()}`)
    /**
     * @desc 监听事件公共方法
     * @param {Function} callback 需要添加或移除的监听事件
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
     * @param {Object} props 需要更新的数据
     * @returns LeakyToy
     */
    update = (props) => {
        this.#checkDom();
        const propsEntries = Object.entries(props);
        if (propsEntries.length > 0) {
            for (const [key, item] of propsEntries) {
                if (item === undefined || item === null || item === false) {
                    this.#dom.removeAttribute(key);
                    if (key === 'style' && this.#props.get('style') instanceof Map) {
                        this.#props.get('style').clear()
                    }
                    if (this.#props.has(key)) {
                        this.#props.delete(key);
                    }
                    continue;
                }
                if (key === 'style') {
                    if (!Array.isArray(item) && item instanceof Object) {
                        this.#buildStyle(item);
                    }
                    continue;
                }
                this.#props.set(key, item);
                this.#dom.setAttribute(key, item.toString());
            }
        }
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
     * @param {string | Node | LeakyToy | LeakyToyArgs} args
     */
    appendChild = (...args) => {
        args = args.flat(Infinity);
        this.#checkDom();
        if (args.length === 0) {
            console.warnLog('小可爱，你是不是忘了点啥？')
            return this;
        }
        const nodeName = this.#dom.nodeName.toLowerCase()
        if (!this.#slotTag.includes(nodeName)) {
            throw new Error('我不能添加子节点，你找别人吧')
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
            if ((typeof args.tag === 'string' && this.#defaultTag.includes(args.tag))) {
                throw new Error(`我${args.tag}是你能插进去的？`);
            }
            if (args.tag instanceof Node) {
                const tagName = args.tag.nodeName.toLocaleLowerCase()
                if (this.#defaultTag.includes(tagName)) {
                    throw new Error(`我${tagName}是你能插进去的？`);
                }
            }
            return new LeakyToy(args).buildDom();
        }
        const temp = []
        const append = (node, parent) => {
            const tempNode = getNode(node);
            if (nodeName === 'iframe') {
                if (!this.#dom.contentWindow) {
                    throw new Error('你得先把我挂到dom上，我才能添加子节点')
                }
            }
            temp.push(tempNode);
            this.#children.set(tempNode.ref, tempNode);
            parent.appendChild(tempNode.getDocument());
        }
        if (args.length === 1) {
            append(args[0], this.getDocument());
        } else {
            const fragment = document.createDocumentFragment();
            for (const item of args) {
                append(item, fragment);
            }
            this.getDocument().appendChild(fragment);
        }
        const childrenAppend = () => {
            for (const item of temp) {
                let tempChildren = item.tempChildren;
                if (tempChildren?.length > 0) {
                    item.appendChild(...tempChildren);
                    item.tempChildren = []
                }
            }
        }
        if (temp.length === 0) {
            return this;
        }
        if (this.#args.tag === 'iframe') {
            setTimeout(() => childrenAppend(), 0);
        } else {
            childrenAppend();
        }
        return this;
    }
    /**
     * @desc 移除子节点
     * @param {string | LeakyToy} child 子节点的ref值或子节点本身
     * @returns LeakyToy
     */
    removeChild = (child) => {
        const ref = child instanceof LeakyToy ? child.ref : child;
        this.#children.get(ref).destroy();
        this.#children.delete(ref);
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
     * 移除样式
     * @param {string} styleName 样式名称
     */
    removeStyle = (styleName) => {
        const styles = this.#props.get('style')
        const name = this.#styleFormat(styleName)
        if (styles && styles instanceof Map && styles.has(name)) {
            styles.delete(name);
            this.#dom.style.removeProperty(name);
        }
    }
    /**
     * @desc 获取子节点
     * @param {string} ref 子节点的ref值
     */
    getChild = (...ref) => {
        ref = ref.flat(Infinity)
        if (ref.length === 1) {
            if (this.#children.has(ref[0])) {
                return this.#children.get(ref[0]);
            }
            return null;
        }
        const children = new Map()
        for (const child of ref) {
            if (this.#children.has(child)) {
                children.set(child, this.#children.get(child));
            }
        }
        return Object.fromEntries(children);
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
 * @param {LeakyToyArgs} args 参数配置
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

