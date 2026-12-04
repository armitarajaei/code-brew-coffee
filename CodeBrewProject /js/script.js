/* ── navbar scroll effect (Armita) ───────────────────────────────────────── */
//This runs every time I scroll the page, I check how far down I am and toggle the navbar's background based on that
window.addEventListener('scroll', () => {
    const nav = document.getElementById('navbar'); //This is the navbar element itself
    if (window.scrollY > 50) { //scrollY tells me how many pixels down the page I am
        nav.classList.add('scrolled'); //I give it a solid background once I've scrolled past 50px
    } else {
        nav.classList.remove('scrolled'); //This goes back to transparent near the top
    }
});

/* ── fade-in on scroll (Armita) ──────────────────────────────────────────── */
//I check every fade-in element on the page and reveal it once it's scrolled close enough to the bottom off the screen
//i reuse this for every section that uses fade-in
function checkFadeIn() {
    const elements = document.querySelectorAll('.fade-in');
    elements.forEach(function(el) {
        const position = el.getBoundingClientRect(); //this shows the element's current position on screen
        if (position.top < window.innerHeight - 80) { //if it's close enough I count it as "in view"
            el.classList.add('visible'); //this triggers the fade/slide animation in my CSS
        }
    });
}
window.addEventListener('scroll', checkFadeIn);
checkFadeIn(); //i run this once immediately so anything that is on screen shows up right away

/* ── typewriter heading effect (Armita) ──────────────────────────────────────────── */
//I type the heading out one letter at a time
function typeWriter() {
    const heading = document.getElementById("typewriter-text");

    if (!heading) {
        return;
    }

    const text = 'Where Code Meets Coffee';
    let i = 0;

    function type() {
        if (i < text.length) {
            heading.innerHTML += text.charAt(i);
            i++;
            setTimeout(type, 80);
        }
    }

    type();
}

/* ── gold line dividers (Armita) ──────────────────────────────────────────── */
//This is the same idea as my checkFadeIn() function, but this time it's for the gold lines I use between sections, they basically "draw" themselves in once they're scrolled into view
function animateGoldLines() {
    const lines = document.querySelectorAll('.gold-line-divider');
    lines.forEach(function(line) {
        const position = line.getBoundingClientRect();
        if (position.top < window.innerHeight - 40) {
            line.classList.add('visible'); //This grows the line from 0 to 100% width in my CSS
        }
    });
}
window.addEventListener('scroll', animateGoldLines);

/* ── load company history (Armita) ─────────────────────────────── */
//I fetch the company's history text from the server and drop it into the page
async function loadHistory() {
    const container = document.getElementById('history-container');
    if (!container) return;
    try {
        const response = await fetch('http://localhost:8080/api/company'); //I ask the server for the data
        const data = await response.json();
        container.innerHTML = data.history.map(p => '<p>' + p + '</p>').join(''); //I loop through the history array in company.json, wrap each paragraph in its own <p> tag, then join them all into one HTML string to insert at once
    } catch (err) {
        container.innerHTML = '<p>Our story is coming soon.</p>'; //This is my fallback just in case if the server isn't running
    }
}

/* ── load awards (Armita) ───────────────────────────────────────── */
//This works like an API connecting the page to the award table
//I fetch the data and build one card per award
async function loadAwards() {
    const container = document.getElementById('awards-container');
    if (!container) return;
    try {
        const response = await fetch('http://localhost:8080/api/awards'); //This asks the server fo the award lists
        const awards = await response.json(); //This turns the response into an array which I can loop through
        let html = ''; //I build up all the card HTML in here as I loop
        for (let i = 0; i < awards.length; i++) {
            html += '<div class="award-card fade-in">'; 
            html += '<h3><img src="images/trophy-icon.svg" alt="Trophy" class="award-trophy-icon"> ' + awards[i].award_title + '</h3>';
            html += '<p>' + awards[i].year_given + ' - ' + awards[i].giver_organization + '</p>';
            html += '</div>';
        }
        container.innerHTML = html; //This inserts every card at once instead of one at a time
        checkFadeIn(); //I run this again so the new cards can get checked straight away
    } catch (err) {
        container.innerHTML = ''; //This leaves it empty if it fails
    }
}

/* ── load testimonials (Armita) ───────────────────────────────────────── */
//This is the same pattern as my loadAwards() function
//I pull from the testimonials endpoint which grabs the top-rated feedback entries straight out of the feedback table
async function loadTestimonials() {
    const container = document.getElementById('testimonials-container');
    if (!container) return;
    try {
        const response = await fetch('http://localhost:8080/api/testimonials'); //This asks the server for the testimonials list
        const testimonials = await response.json();
        let html = '';
        for (let i = 0; i < testimonials.length; i++) {
            html += '<div class="testimonial-card fade-in">';
            html += '<p class="testimonial-quote">"' + testimonials[i].user_comment + '"</p>'; //This is wrapped in quotes so it reads what someone has said
            html+='</div>'
        }
        container.innerHTML = html;
        checkFadeIn();
    } catch (err) {
        container.innerHTML = '';
    }
}

/* ── load services (Ayesha) ─────────────────────────────────────── */
async function loadServices() {
    const container = document.getElementById('services-container');
    if (!container) return;
    try {
        const response = await fetch('http://localhost:8080/api/services');
        const services = await response.json();
        let html = '';
        for (let i = 0; i < services.length; i++) {
            const s = services[i];
            const mediaHTML = s.image
                ? '<img class="service-card-img" src="' + s.image + '" alt="' + s.name + '">'
                : '<div class="service-card-emoji"><i data-lucide="' + s.icon + '"></i></div>';
            html += '<div class="service-card fade-in">';
            html += mediaHTML;
            html += '<div class="service-card-body">';
            html += '<span class="service-card-tag">' + s.category + '</span>';
            html += '<h3 class="service-card-name">' + s.name + '</h3>';
            html += '<p class="service-card-desc">' + s.description + '</p>';
            html += '<p class="service-card-price">' + s.price + '</p>';
            html += '</div></div>';
        }
        container.innerHTML = html;
        lucide.createIcons();
        checkFadeIn();
    } catch (err) {
        container.innerHTML = '<p class="loading-text">Services coming soon.</p>';
    }
}

/* ── load full menu table with category filters (Ayesha) ────────── */
/* fetches all menu items from the server then renders them in a     */
/* table — filter buttons show/hide rows by category without         */
/* making a new request each time                                    */

var allMenuItems = []; /* store items globally so filters can reuse them */

async function loadMenu() {
    const tbody = document.getElementById('menu-table-body');
    if (!tbody) return;

    try {
        const response = await fetch('http://localhost:8080/api/menu');
        allMenuItems = await response.json();
        renderMenuTable(allMenuItems);
       initMenuFilters();
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="4" class="loading-text">Menu coming soon.</td></tr>';
    }
}

/* builds table rows from an array of menu items */
function renderMenuTable(items) {
    const tbody = document.getElementById('menu-table-body');
    if (!tbody) return;

    if (items.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="loading-text">No items found.</td></tr>';
        return;
    }

    let html = '';
    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        html += '<tr class="menu-row fade-in">';
        html += '<td>' + (i + 1) + '</td>';
        html += '<td>' + item.name + '</td>';
        html += '<td><span class="menu-category-tag">' + item.category + '</span></td>';
        html += '<td>' + item.price + '</td>';
        html += '</tr>';
    }
    tbody.innerHTML = html;
    checkFadeIn();
}

/* wires up the category filter buttons above the menu table */
function initMenuFilters() {
    const buttons = document.querySelectorAll('.filter-btn');
    if (!buttons.length) return;

    buttons.forEach(function(btn) {
        btn.addEventListener('click', function() {

            /* update active button style */
            buttons.forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');

            /* filter items by selected category */
            const selected = btn.getAttribute('data-category');
            if (selected === 'all') {
                renderMenuTable(allMenuItems);
            } else {
                const filtered = allMenuItems.filter(function(item) {
                    return item.category === selected;
                });
                renderMenuTable(filtered);
            }
        });
    });
}

/* ── load team (Ayesha) ─────────────────────────────────────────── */
function getInitials(name) {
    return name
        .split(' ')
        .map(function(part) { return part[0].toUpperCase(); })
        .join('');
}

async function loadTeam() {
    const container = document.getElementById('team-container');
    if (!container) return;
    try {
        const response = await fetch('http://localhost:8080/api/team');
        const team = await response.json();
        let html = '';
        for (let i = 0; i < team.length; i++) {
            const m = team[i];
            const avatarHTML = m.photo
                ? '<img class="team-card-avatar" src="' + m.photo + '" alt="' + m.name + '">'
                : '<div class="team-card-initials">' + getInitials(m.name) + '</div>';
            html += '<div class="team-card fade-in">';
            html += avatarHTML;
            html += '<h3 class="team-card-name">' + team[i].name + '</h3>';
            html += '<p class="team-card-role">' +team[i].role + '</p>';
            html += '<p class="team-card-bio">' + team[i].bio + '</p>';
            html += '</div>';
        }
        container.innerHTML = html;
        checkFadeIn();
    } catch (err) {
        container.innerHTML = '<p class="loading-text">Team profiles coming soon.</p>';
    }
}

/* ── booking form validation (Ayesha) ──────────────────────────── */
function initBookingForm() {
    const form = document.getElementById('booking-form');
    if (!form) return;

    const successMessage = document.getElementById('booking-success-message');

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        let isValid = true;

        function setError(input, show) {
            const group = input.closest('.form-group');
            if (show) {
                group.classList.add('has-error');
                isValid = false;
            } else {
                group.classList.remove('has-error');
            }
        }

        const nameInput    = document.getElementById('booking-name');
        const emailInput   = document.getElementById('booking-email');
        const phoneInput   = document.getElementById('booking-phone');
        const branchInput  = document.getElementById('booking-branch');
        const serviceInput = document.getElementById('booking-service');
        const dateInput    = document.getElementById('booking-date');
        const timeInput    = document.getElementById('booking-time');

        /* name must not be empty */
        setError(nameInput, nameInput.value.trim() === '');

        /* email format check: name@domain.ext */
        const emailPattern = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
        setError(emailInput, !emailPattern.test(emailInput.value.trim()));

        /* UAE phone format: +971 5X XXX XXXX (matches Baran's pattern) */
        const phonePattern = /^\+971 [5]\d \d{3} \d{4}$/;
        setError(phoneInput, !phonePattern.test(phoneInput.value.trim()));

        /* a branch must be selected */
        setError(branchInput, branchInput.value === '');

        /* a service must be selected */
        setError(serviceInput, serviceInput.value === '');

        /* date must not be empty or in the past */
        const today = new Date().toISOString().split('T')[0];
        setError(dateInput, dateInput.value === '' || dateInput.value < today);

        /* time must not be empty */
        setError(timeInput, timeInput.value === '');

        if (isValid) {
            successMessage.classList.add('visible');
            form.reset();
        } else {
            successMessage.classList.remove('visible');
        }
    });
}

/* ── init ───────────────────────────────────────────────────────── */
//I run everything once the page has fully loaded
document.addEventListener('DOMContentLoaded', function() {
    typeWriter();
    checkFadeIn();
    animateGoldLines();
    loadHistory();
    loadTestimonials();
    loadAwards();
    loadServices();
    loadMenu();
    loadTeam();
    initBookingForm();
});