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
    #dom
    constructor(options) {
        this.#args = options;
        this.init();
    }
    init = () => {
        this.#dom = leakyToy({
            tag: document.body,
            tagType: 'parent',
            props: {
                style: {
                    overflow: 'hidden'
                }
            },
            children: {
                tag: 'div',
                props: {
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
                },
                children: {
                    tag: 'div',
                    props: {
                        style: {
                            width: '50%',
                            padding: '20px 20px 50px',
                            border: '1px solid black',
                            backgroundColor: 'white',
                            borderRadius: '5px',
                            position: 'relative',
                        }
                    },
                    children: [
                        {
                            tag: 'p',
                            text: this.#args.message,
                            props: {
                                style: {
                                    lineHeight: '30px',
                                    fontSize: '14px',
                                }
                            }
                        },
                        {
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
                            events: {click: {fn: this.#close}},
                        }
                    ]
                }
            }});
    }
    #close = async () => {
        try {
            this.#dom.clearAllChildren().update({style: {overflow: ''}});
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



















