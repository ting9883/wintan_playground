/**
 * @Author: 36027
 * @Date: 2026/12/12 14:45
 * @Last Modified by: 2026/12/12 14:45
 * @des:
 */

(function () {
    let iframe;
    let body;
    document.querySelector('#add-iframe').onclick = function () {
        if (iframe) {
            dialog.alert('我都创建啦，先把我删了吧！^_^');
            return;
        }
        body = leakyToy({
            tag: document.querySelector('#placeholder'),
            tagType: 'parent',
            children: {
                tag: 'iframe',
                ref: 'iframe',
                props: {
                    style: {
                        backgroundColor: '#eee',
                        width: '300px',
                        height: '300px',
                        border: 'none',
                        position: 'fixed',
                        top: '50%',
                        left: '50%',
                        marginTop: '-150px',
                        marginLeft: '-150px',
                    }
                },
                children: [
                    leakyToy({tag: 'div', children: [
                            {tag: 'a', props: {name: 'link1'}, text: '123'},
                            {tag: 'a', props: {name: 'link2'}, text: '456'},
                            {tag: 'a', props: {
                                    name: 'link3',
                                    href: '/a.html'
                                }, text: '789'},
                            {tag: 'a', props: {
                                    name: 'link4',
                                    href: '/a1.html'
                                }, text: 'bye'}
                        ]}),
                    leakyToy({tag: 'div', children: ['form', 'form', 'form']}),
                    leakyToy({tag: 'div', children: ['img', 'img']})
                ]
            }
        });
        iframe = LeakyToyMap.get('iframe');
        const iframeDom = iframe.getDocument().ownerDocument;
        console.syncLog(iframeDom.anchors);
        console.syncLog(iframeDom.forms);
        console.syncLog(iframeDom.images);
        console.syncLog(iframeDom.links);
        console.warnLog('bye bye')
        dialog.alert('我打开啦');
    }
    document.querySelector('#del-iframe-children').onclick = function () {
        if (!iframe) {
            dialog.alert('我还没创建呢！^_^');
            return;
        }
        iframe.clearAllChildren();
    }
    document.querySelector('#del-iframe').onclick = function () {
        if (!iframe) {
            dialog.alert('我还没创建呢！^_^');
            return;
        }
        body.removeChild(iframe);
        iframe = null;
        dialog.alert('我消失啦');
    }

})();