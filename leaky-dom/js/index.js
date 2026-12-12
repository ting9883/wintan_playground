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
    const app = document.getElementById('app');
    let currentColor;
    const changeColor = (obj) => {
        const filter = currentColor ? colorList.filter(color => color.type !== currentColor.type) : colorList
        const randomIndex = Math.floor(Math.random() * filter.length);
        if (currentColor) {
            app.classList.remove(currentColor.type)
        }
        currentColor = filter[randomIndex];
        app.classList.add(currentColor.type)
        obj.textContent = currentColor.text;
    }
    const changeBack = document.querySelector('#change-back');
    changeColor(changeBack);
    changeBack.onclick = function () {
        changeColor(this)
    }
})();