# leaky-dom (四处漏风简易操作Dom)

> 学习红宝书为了少写createElement随手写的练手小玩具

>[[查看源码](./js/LeakyToy.js)]
>[[查看小例子](./js/demo.js)]

>注：这就是学习红宝书为了少写createElement随手写的练手小玩具，纯属娱乐，上生产会极度漏风，框架多香

## 以下是使用小例子
```js
leakyToy({tag: 'div'}).appendChild(
    leakyToy({tag: 'a', props: {name: 'link1'}, text: '123'}),
    leakyToy({tag: 'a', props: {name: 'link2'}, text: '456'}),
);
```

