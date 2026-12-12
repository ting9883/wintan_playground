/**
 * @Author: 36027
 * @Date: 2026/12/8 11:55
 * @Last Modified by: 2026/12/8 11:55
 * @des:
 */
(function () {
    const colorList = [
        {type: 'light', text: '浅色'},
        {type: 'new-spring', text: '新春'},
        {type: 'dark', text: '深色'}
    ]
    const changeColor = (obj) => {
        const app = document.getElementById('app');
        const appClass = app.classList[0];
        const filter = colorList.filter(color => color.type !== appClass)
        const randomIndex = Math.floor(Math.random() * filter.length);
        const color = filter[randomIndex];
        app.classList.remove(appClass)
        app.classList.add(color.type)
        obj.textContent = color.text;
    }
    const changeBack = document.querySelector('#change-back');
    changeColor(changeBack);
    changeBack.onclick = function () {
        changeColor(this)
    }
})();