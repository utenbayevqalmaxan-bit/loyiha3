const API = 'https://look-1-hm89.onrender.com'
const customersList = document.querySelector('.customers-list')
const ordersList = document.querySelector('.orders-list')
const userAdd = document.querySelector('#userAdd')
const usernameInput = document.querySelector('#usernameInput')
const telephoneInput = document.querySelector('#telephoneInput')
const clientId = document.querySelector('#clientId')
const userHeader = document.querySelector('#userHeader')
const foodsForm = document.querySelector('#foodsForm')
const foodsSelect = document.querySelector('#foodsSelect')
const foodsCount = document.querySelector('#foodsCount')
let selectedUser = null
let addedUsers = JSON.parse(localStorage.getItem('lookAddedUsers') || '[]')

function safe(text) {
    return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
}

async function request(path, data) {
    let options = {}
    if (data) {
        options = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }
    }
    let response = await fetch(API + path, options).catch(() => null)
      if (!response) { alert('Serverga ulanib bolmadi'); return }
    let result = await response.json().catch(() => null)
      if (!response.ok || !result || result.status >= 400) {
        alert(result && result.message ? result.message : 'Serverda xatolik')
        return
    }
    return result.data
}

async function getUsers() {
    let users = await request('/users')
    if (!users) return
    users = users.filter(user => {
        let name = user.username.trim().toLowerCase()
        return name == 'sobir' || name == 'alisher' || addedUsers.includes(user.userId)
    })
    customersList.innerHTML = ''
    users.forEach(user =>{
        customersList.innerHTML += `<li class="customer-item"><span class="customer-name">${safe(user.username)}</span><a class="customer-phone" href="tel:${safe(user.telephone)}">${safe(user.telephone)}</a></li>`
    })
    customersList.querySelectorAll('li').forEach((li, i) => {
        li.onclick =()=> selectUser(users[i])
    })
    if (selectedUser == null && users.length) selectUser(users[0])
}

function selectUser(user) {
    selectedUser           = user.userId
    clientId.textContent   = user.userId
    userHeader.textContent = user.username
    ordersList.innerHTML   = ''
    getOrders(user.userId)
}

async function getFoods() {
    let foods = await request('/foods')
    if (!foods) return
    foodsSelect.innerHTML = ''
    foods.forEach(food => {
        foodsSelect.innerHTML += `<option value="${safe(food.foodId)}">${safe(food.food_name)}</option>`
    })
}

async function getOrders(userId) {
    let orders = await request('/orders/' + userId)
    if (!orders || selectedUser != userId) return
    ordersList.innerHTML = ''
    orders.forEach(order =>{
        order.foods.forEach(food =>{
            ordersList.innerHTML += `<li class="order-item"><img src="${API + safe(food.food_img)}" alt="${safe(food.food_name)}"><div><span class="order-name">${safe(food.food_name)}</span><span class="order-count">${safe(order.count)}</span></div></li>`
        })
    })
}

userAdd.onsubmit = async function(event){
    event.preventDefault()
    let user = await request('/users', { username: usernameInput.value.trim(), telephone: telephoneInput.value.trim() })
    if (!user) return
    addedUsers.push(user.userId)
    localStorage.setItem('lookAddedUsers', JSON.stringify(addedUsers))
    userAdd.reset()
    selectUser(user)
    getUsers()
}

foodsForm.onsubmit = async function(event) {
    event.preventDefault()
    let userId  = selectedUser
    let foodId  = Number(foodsSelect.value)
    let count   = Number(foodsCount.value)
    if (userId  == null || !foodId || !Number.isInteger(count) || count <= 0) {
        alert('Mijoz, taom va togri miqdorni tanlang')
        return
    }
    let order = await request('/orders', { userId, foodId, count })
    if (order) {
        foodsCount.value = ''
        getOrders(userId)
    }
}

customersList.innerHTML = ''
ordersList.innerHTML    = ''
foodsSelect.innerHTML   = ''
clientId.textContent    = '-'
userHeader.textContent  = ''
getUsers()
getFoods()
