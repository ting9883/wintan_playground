/**
 * @Author: 36027
 * @Date: 2026/12/12 14:45
 * @Last Modified by: 2026/12/12 14:45
 * @des:
 */

(function () {
    const body = document.querySelector('#placeholder');
    let iframe;
    document.querySelector('#add-iframe').onclick = function () {
        if (iframe) {
            dialog.alert('我都创建啦，先把我删了吧！^_^');
            return;
        }
        const divList = [
            easyDom({tag: 'div'}).appendChild(
                easyDom({tag: 'a', props: {name: 'link1'}, text: '123'}),
                easyDom({tag: 'a', props: {name: 'link2'}, text: '456'}),
                easyDom({tag: 'a', props: {
                        name: 'link3',
                        href: '/a.html'
                    }, text: '789'}),
                easyDom({tag: 'a', props: {
                        name: 'link4',
                        href: '/a1.html'
                    }, text: 'bye'}),),
            easyDom({tag: 'div'}).appendChild(easyDom('form'), easyDom('form'), easyDom('form')),
            easyDom({tag: 'div'}).appendChild(easyDom('img'), easyDom('img')),
        ]
        iframe = easyDom({tag: 'iframe', props: {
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
        }}});
        body.appendChild(iframe.getDocument());
        iframe.appendChild(...divList);
        const iframeDom = iframe.getDocument().ownerDocument;
        console.syncLog(iframeDom.anchors);
        console.syncLog(iframeDom.forms);
        console.syncLog(iframeDom.images);
        console.syncLog(iframeDom.links);
        console.warnLog('bye bye')
        dialog.alert('我打开啦');
    }
    document.querySelector('#del-iframe').onclick = function () {
        if (!iframe) {
            dialog.alert('我还没创建呢！^_^');
            return;
        }
        iframe.destroy();
        iframe = null;
        dialog.alert('我消失啦');
    }
})();