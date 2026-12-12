/**
 * @Author: 36027
 * @Date: 2026/12/8 11:55
 * @Last Modified by: 2026/12/8 11:55
 * @des:
 */
const colorList = [
    {type: 'light', text: '浅色'},
    {type: 'new-spring', text: '新春'},
    {type: 'dark', text: '深色'}
]
let color = colorList[0]
const app = document.getElementById('app');
const changeBack = document.querySelector('#change-back');
changeBack.innerText = color.text;
app.classList.add(color.type)
changeBack.onclick = function (e) {
    const appClass = app.classList[0];
    const filter = colorList.filter(color => color.type !== appClass)
    const randomIndex = Math.floor(Math.random() * filter.length);
    const color = filter[randomIndex];
    app.classList.remove(appClass)
    app.classList.add(color.type)
    e.innerText = color.text;
}