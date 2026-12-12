/**
 * @Author: 36027
 * @Date: 2026/12/8 11:53
 * @Last Modified by: 2026/12/8 11:53
 * @des:
 */

const log = ({text = '', color = '#eee', async = false}, ...args) => {
    const temp = (timestamp) => console.log(`%c[${text ? text : ''}${async ? '异步' : '同步'}日志-${timestamp}ms]\r\r\r`, `color: ${color}; font-weight: bold;`, ...args);
    const time = () =>  performance.now().toFixed(2);
    if (async) {
        setTimeout(() => {
            temp(time());
        }, 0)
    } else {
        temp(time());
    }
}
console.asyncLog = (...args) => {
    log({color: '#FF00FF', async: true}, ...args);
};
console.syncLog = (...args) => {
    log({color: '#00BFFF'}, ...args);
}
console.warnLog = (...args) => {
    log({text: '警告', color: '#FF9800'}, ...args);
}

class Alert {
    #args
    #dom = {
        body: document.body,
        parent: null,
        content: null,
        contentText: null,
        closeButton: null,
    }
    constructor(options) {
        this.#args = options;
        this.init();
    }
    init = () => {
        this.#dom.parent = easyDom({tag: 'div', props: {
                style: {
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    zIndex: '999999',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'rgba(0, 0, 0, 0.8)',
                }
        }});
        this.#dom.content = easyDom({tag: 'div', props: {
                style: {
                    width: '50%',
                    padding: '20px 20px 50px',
                    border: '1px solid black',
                    backgroundColor: 'white',
                    borderRadius: '5px',
                    position: 'relative',
                }
        }});
        this.#dom.contentText = easyDom({tag: 'p', text: this.#args.message, props: {
                style: {
                    lineHeight: '30px',
                    fontSize: '14px',
                }
        }})
        this.#dom.closeButton = easyDom({
            tag: 'button',
            text: '关闭',
            props: {
                style: {
                    position: 'absolute',
                    right: '20px',
                    bottom: '20px',
                    padding: '0 15px',
                    height: '30px',
                    lineHeight: '30px',
                    backgroundColor: '#71549f',
                    color: 'white',
                    border: 'none',
                    borderRadius: '3px',
                    cursor: 'pointer',
                }
            },
            events: [{click: {fn: this.#close}}],
        })
        this.#dom.content.appendChild(this.#dom.contentText, this.#dom.closeButton);
        this.#dom.parent.appendChild(this.#dom.content);
        this.#dom.body.appendChild(this.#dom.parent.getDocument());
        this.#dom.body.style.overflow = 'hidden';
    }
    #close = async () => {
        try {
            this.#dom.parent.destroy();
            this.#dom.body.style.overflow = '';
            this.#args.close && await this.#args.close()
            this.#args.resolve()
        } catch (e) {
            this.#args.reject(e);
        } finally {
            this.#args = null;
            this.#dom = null;
        }

    }
}

const dialog = {
    alert: (args = '') => {
        return new Promise ((resolve, reject) => {
            const options = typeof args === 'string' ? {message: args} : args;
            options.resolve = resolve;
            options.reject = reject;
            new Alert(options)
        });
    }
}

/**
 * @typedef {{
 *     fn: Function,
 *     capture: Boolean
 * }} EventsType
 */
/**
 * @typedef {String | EasyDom | Node | {
 *          tag: String | EasyDom | Node,
 *          props?: Object,
 *          events?: EventsType | EventsType[]
 *          text?: String
 *          ref?: String,
 *          children?: EasyDomArgs | EasyDomArgs[]
 *          isParent?: Boolean
 *     }} EasyDomArgs
 */
/**
 * @type {Map<String, EasyDom>}
 */
const EasyDomMap = new Map();
/** 四处漏风简易操作Dom类 */
class EasyDom {
    /** @type EasyDomArgs */
    #args = {tag: 'div', props: {}, events: [], text: '', destroy: () => {}, children: [], isParent: false};
    /** @type {Document | Text | Element | HTMLIFrameElement} */
    #dom
    /** @type {String[]} */
    #slotTag = ['div', 'ul', 'li', 'p', 'button', 'iframe', 'a', 'form'];
    /** @type {String[]} */
    #tag = ['img'];
    /** @type {Map<String, EasyDom>} */
    #children = new Map();
    /** @type Boolean */
    #init = false;
    ref = ''
    tempChildren = [];
    /**
     * 构造函数
     * @param args {EasyDomArgs} 参数配置
     */
    constructor(args) {
        this.#args = Object.assign(this.#args, args);
    }
    /** @returns EasyDom */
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
            if (EasyDomMap.has(ref)) {
                throw new Error(`小邋遢，你还记得在哪里用过ref=【${ref}】这个名字吗？赶紧改了`);
            }
            tempRef = ref;
        } else {
            tempRef = '小邋遢_' + Math.random().toString(36).slice(2, 8) + '_' + new Date().getTime();
        }
        this.ref = tempRef;
        EasyDomMap.set(tempRef, this);
        if (tag instanceof Node) {
            this.#dom = tag
        } else if (!this.#slotTag.includes(tag) && !this.#tag.includes(tag)) {
            this.#dom = document.createTextNode(tag.toString());
            return this;
        } else {
            this.#dom = document.createElement(tag);
        }
        if (this.#slotTag.includes(tag) || this.#tag.includes(tag)) {
            this.update(this.#args.props);
        }
        if (this.#args.events?.length > 0) {
            for (const event of this.#args.events) {
                this.#addEvent(event);
            }
        }
        if (this.#slotTag.includes(tag)) {
            const text = this.#args.text || '';
            if (text.trim() !== '') {
                this.#dom.textContent = text;
            }
        }
        this.tempChildren = Array.isArray(this.#args.children) ? this.#args.children : [this.#args.children];
        if (this.#args.isParent) {
            if (this.tempChildren.length > 0) {
                this.appendChild(...this.tempChildren);
                this.tempChildren = [];
            }
        }
        return this
    }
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
    #addEvent = () => {
        this.#eventOperation((key, item) => {
            this.#dom.addEventListener(key, item.fn, typeof item.capture === 'boolean' ? item.capture : false);
        });
    }
    #removeEvent = () => {
        this.#eventOperation((key, item) => {
            this.#dom.removeEventListener(key, item.fn);
        });
    }
    #checkDom() {
        if (!this.#args || !this.#dom) {
            throw new Error('我已经拜拜了，你找别人吧');
        }
    }
    /**
     * @desc 更新数据
     * @returns EasyDom
     * @param props {Object} 需要更新的数据
     */
    update = (props) => {
        this.#checkDom();
        const propsEntries = Object.entries(props);
        if (propsEntries.length > 0) {
            for (const [key, item] of propsEntries) {
                if (key === 'style') {
                    Object.assign(this.#dom.style, item);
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
     * @returns EasyDom
     * @param args {String | Node | EasyDom}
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
            if (dom instanceof EasyDom) {
                return dom;
            }
            const domIsStr = typeof dom === 'string'
            if (domIsStr && EasyDomMap.has(dom)) {
                return EasyDomMap.get(dom)
            }
            const args = domIsStr ? {tag: dom} : dom;
            return new EasyDom(args).buildDom();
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
    removeChild = (child) => {
        const ref = child.ref;
        this.#children.get(ref).destroy();
        this.#children.remove(ref);
    }
    clearAllChildren = () => {
        for (const child of this.#children.values()) {
            child.destroy();
        }
        setTimeout(() => {
            this.#children.clear();
        }, 0)
    }
    /**
     * @desc 销毁
     * @returns EasyDom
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
            EasyDomMap.delete(this.ref);
            this.#children.clear();
            this.#args = null;
            this.#dom = null;
        }
        return this
    }
}
/**
 * @desc 四处漏风简易操作Dom工厂函数
 * @param args {EasyDomArgs} 参数配置
 * @returns {EasyDom} 返回实例
 */
const easyDom = (args) => {
    try {
        const argsIsString = typeof args === 'string';
        if (args === null || args === undefined || (argsIsString && args.trim() === '')) {
            throw new Error('你调用我又不传参，是想让我原地起飞吗？');
        }
        if (argsIsString && EasyDomMap.has(args)) {
            return EasyDomMap.get(args);
        }
        if (!argsIsString) {
            if (args instanceof EasyDom) {
                return args;
            }
            if (args.tag instanceof EasyDom) {
                return args.tag;
            }
            if (args instanceof Node) {
                return new EasyDom({tag: args}).buildDom();
            }
        }
        return new EasyDom(argsIsString ? {tag: args} : args).buildDom()
    } catch (e) {
        throw new Error(e)
    }
}


















