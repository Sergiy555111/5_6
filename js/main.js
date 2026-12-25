'use strict';

const buttonAuth = document.querySelector('.button-auth');
const modalAuth = document.querySelector('.modal-auth');
const closeAuth = document.querySelector('.close-auth');
const logInForm = document.querySelector('#logInForm');
const loginInput = document.querySelector('#login');
const passwordInput = document.querySelector('#password');
const userName = document.querySelector('.user-name');
const buttonOut = document.querySelector('.button-out');
const cardsRestaurants = document.querySelector('.cards-restaurants');
const containerPromo = document.querySelector('.container-promo');
const restaurants = document.querySelector('.restaurants');
const menu = document.querySelector('.menu');
const logo = document.querySelector('.logo');
const cardsMenu = document.querySelector('.cards-menu');
const restaurantTitle = menu.querySelector('.restaurant-title');
const restaurantRating = menu.querySelector('.rating');
const restaurantPrice = menu.querySelector('.price');
const restaurantCategory = menu.querySelector('.category');
const inputSearch = document.querySelector('.input-search');

const RED_COLOR = '#ff0000';
let login = localStorage.getItem('gloDelivery');

const getData = async function (url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Помилка за адресою ${url}, статус помилки ${response.status}`);
    }

    return await response.json();
};

const toggleModalAuth = () => {
    modalAuth.classList.toggle('is-open');

    if (modalAuth.classList.contains('is-open')) {
        loginInput.style.borderColor = '#000';
        passwordInput.style.borderColor = '#000';
        window.disableScroll();
    } else {
        window.enableScroll();
    }
};

function authorized() {
    function logOut() {
        login = null;
        localStorage.removeItem('gloDelivery');
        buttonAuth.style.display = '';
        userName.style.display = '';
        buttonOut.style.display = '';
        buttonOut.removeEventListener('click', logOut);
        checkAuth();
    }

    userName.textContent = login;
    buttonAuth.style.display = 'none';
    userName.style.display = 'inline';
    buttonOut.style.display = 'flex';
    buttonOut.addEventListener('click', logOut);
}

function notAuthorized() {
    function closeModalByOverlay(event) {
        if (event.target.classList.contains('is-open')) {
            toggleModalAuth();
        }
    }

    function logIn(event) {
        event.preventDefault();

        const loginValue = loginInput.value.trim();
        const passwordValue = passwordInput.value.trim();

        loginInput.style.borderColor = loginValue ? '#000' : 'red';
        passwordInput.style.borderColor = passwordValue ? '#000' : 'red';

        if (loginValue && passwordValue) {
            login = loginValue;
            localStorage.setItem('gloDelivery', login);
            toggleModalAuth();
            buttonAuth.removeEventListener('click', toggleModalAuth);
            closeAuth.removeEventListener('click', toggleModalAuth);
            modalAuth.removeEventListener('click', closeModalByOverlay);
            logInForm.removeEventListener('submit', logIn);
            logInForm.reset();
            checkAuth();
        }
    }

    buttonAuth.addEventListener('click', toggleModalAuth);
    closeAuth.addEventListener('click', toggleModalAuth);
    modalAuth.addEventListener('click', closeModalByOverlay);
    logInForm.addEventListener('submit', logIn);
}

function checkAuth() {
    if (login) {
        authorized();
    } else {
        notAuthorized();
    }
}

function createCardRestaurant({
    image,
    kitchen,
    name,
    price,
    products,
    stars,
    time_of_delivery: timeOfDelivery
}) {
    const card = `
        <a class="card card-restaurant" data-products="${products}">
            <img src="${image}" alt="${name}" class="card-image" />
            <div class="card-text">
                <div class="card-heading">
                    <h3 class="card-title">${name}</h3>
                    <span class="card-tag tag">${timeOfDelivery} хвилин</span>
                </div>
                <div class="card-info">
                    <div class="rating">${stars}</div>
                    <div class="price">від ${price} ₴</div>
                    <div class="category">${kitchen}</div>
                </div>
            </div>
        </a>
    `;

    cardsRestaurants.insertAdjacentHTML('beforeend', card);
}

function createCardGood({ description, id, image, name, price }) {
    const card = document.createElement('div');
    card.className = 'card';

    card.insertAdjacentHTML('beforeend', `
        <img src="${image}" alt="${name}" class="card-image" />
        <div class="card-text">
            <div class="card-heading">
                <h3 class="card-title card-title-reg">${name}</h3>
            </div>
            <div class="card-info">
                <div class="ingredients">${description}</div>
            </div>
            <div class="card-buttons">
                <button class="button button-primary button-add-cart" id="${id}">
                    <span class="button-card-text">У кошик</span>
                    <span class="button-cart-svg"></span>
                </button>
                <strong class="card-price-bold">${price} ₴</strong>
            </div>
        </div>
    `);

    cardsMenu.insertAdjacentElement('beforeend', card);
}

function openGoods(event) {
    const target = event.target;
    const restaurant = target.closest('.card-restaurant');

    if (!restaurant) {
        return;
    }

    event.preventDefault();

    if (login) {
        const restaurantName = restaurant.querySelector('.card-title');
        const cardRating = restaurant.querySelector('.rating');
        const cardPrice = restaurant.querySelector('.price');
        const cardCategory = restaurant.querySelector('.category');

        cardsMenu.textContent = '';

        if (restaurantName) restaurantTitle.textContent = restaurantName.textContent;
        if (cardRating) restaurantRating.textContent = cardRating.textContent;
        if (cardPrice) restaurantPrice.textContent = cardPrice.textContent;
        if (cardCategory) restaurantCategory.textContent = cardCategory.textContent;

        containerPromo.classList.add('hide');
        restaurants.classList.add('hide');
        menu.classList.remove('hide');

        getData(`./db/${restaurant.dataset.products}`).then((data) => {
            data.forEach(createCardGood);
        });
    } else {
        toggleModalAuth();
    }
}

cardsRestaurants.addEventListener('click', openGoods);

inputSearch.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') {
        return;
    }

    const target = event.target;
    const value = target.value.trim();

    if (!value) {
        target.style.backgroundColor = RED_COLOR;
        target.value = '';
        setTimeout(() => {
            target.style.backgroundColor = '';
        }, 1500);
        return;
    }

    getData('./db/partners.json')
        .then((data) => data.map((partner) => partner.products))
        .then((linksProduct) => {
            cardsMenu.textContent = '';
            containerPromo.classList.add('hide');
            restaurants.classList.add('hide');
            menu.classList.remove('hide');

            restaurantTitle.textContent = 'Результат пошуку';
            restaurantRating.textContent = '';
            restaurantPrice.textContent = '';
            restaurantCategory.textContent = 'Різна кухня';

            linksProduct.forEach((link) => {
                getData(`./db/${link}`).then((data) => {
                    const resultSearch = data.filter((item) =>
                        item.name.toLowerCase().includes(value.toLowerCase())
                    );

                    resultSearch.forEach(createCardGood);
                });
            });
        });
});

logo.addEventListener('click', (event) => {
    event.preventDefault();
    containerPromo.classList.remove('hide');
    restaurants.classList.remove('hide');
    menu.classList.add('hide');
});

checkAuth();

cardsRestaurants.textContent = '';
getData('./db/partners.json').then((data) => {
    data.forEach(createCardRestaurant);
});
