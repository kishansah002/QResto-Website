// ..........................................NavBar Area................................................
// Create the cross icon
let crossBar = document.createElement("i");
crossBar.classList.add("fa-solid");
crossBar.classList.add("fa-xmark");
crossBar.classList.add("dropbtn");
crossBar.style.color = "red";
// Select the menu bar
let menuBar = document.querySelector(".fa-bars");
// Boolean to track the click state
let isMenuClicked = false;
let isCrossClicked = false;
// const BACKEND_URL = 'https://qresto.in'; /// for production
const BACKEND_URL = 'http://localhost:3001'; // for local
// Add click event listener to the menu bar
menuBar.addEventListener("click", () => {
    isMenuClicked = true; // Toggle the click state
    menuClick(); // Call the function to handle the click
});

// Function to handle the menu click
let menuClick = () => {
    isCrossClicked = false;
    menuBar.remove();
    document.querySelector(".dropdown").prepend(crossBar);
    document.body.style.backgroundColor = "white"; // Change the background color to white
    document.querySelectorAll("#nav-bar > ul > li").forEach((item) => {
        item.style.display = "none"; // Hide all navbar items except dropdown
    });
    document.querySelectorAll("main").forEach((item) => {
        item.style.display = "none"; // Hide all main items
    });
    document.querySelectorAll("footer").forEach((item) => {
        item.style.display = "none"; // Hide all main items
    });
    document.querySelector(".dropdown-content").style.display = "block"; // Show the dropdown content
};

// Add click event listener to the cross bar
crossBar.addEventListener("click", () => {
    isCrossClicked = true; // Toggle the click state
    crossClick(); // Call the function to handle the click
});
let crossClick = () => {
    isMenuClicked = false;
    crossBar.remove();
    document.querySelector(".dropdown").prepend(menuBar);
    document.body.style.backgroundColor = ""; // Reset the background color
    document.querySelectorAll("#nav-bar > ul > li").forEach((item) => {
        item.style.display = ""; // Show all navbar items
    });
    document.querySelectorAll("main").forEach((item) => {
        item.style.display = ""; // Hshow all items
    });
    document.querySelectorAll("footer").forEach((item) => {
        item.style.display = ""; // show all footer items
    });
    document.querySelector(".dropdown-content").style.display = "none"; // Hide the dropdown content
}
// navbar ke dropdown me kisi option ko click krne pe niche wala fuction execute hoga
function navigateToSection(sectionId) {
    const targetElement = document.getElementById(sectionId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
      console.log('Navigating to', sectionId);
      crossClick();
    } else {
      console.error('Element with ID ' + sectionId + ' not found.');
    }
  }
document.addEventListener("DOMContentLoaded", () => {
    // Show the dropdown menu icon initially in mobile view
    const dropdown = document.querySelector(".dropdown");
    if (dropdown) {
        dropdown.style.display = "inline-block";
    }
    // Initially hide the dropdown content
    document.querySelector(".dropdown-content").style.display = "none";
});
// ...............................Hero-HTMLTextAreaElement......................................

document.addEventListener("DOMContentLoaded", () => {
    const description = document.querySelector("#Hero-Area #description");
    const heroArea = document.querySelector("#Hero-Area");

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                heroArea.classList.add("show-description");
            }
        });
    }, {
        threshold: 0.3  // Trigger when 10% of the element is visible
    });

    observer.observe(description);
});
// ......................................................steps Area..............................................
document.addEventListener('DOMContentLoaded', function () {
    const stepBoxes = document.querySelectorAll('.stepBox');

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    stepBoxes.forEach(stepBox => {
        observer.observe(stepBox);
    });
});
// ...................................................for product and price section ...............................................
document.addEventListener('DOMContentLoaded', function () {
    const section = document.getElementById('products');
    const products = document.querySelectorAll('#products .product');
    const leftColumn = document.getElementById('leftColumn');
    const rightColumn = document.getElementById('rightColumn');
    if (window.innerWidth <= 576) { // Only for phones
        // Add the 'appear' class when the page loads
        products.forEach(product => {
            product.classList.add('appear');
        });
        leftColumn.classList.add('appear');
        rightColumn.classList.add('appear');
    }
    else{
        window.addEventListener('scroll', function () {
            const sectionTop = section.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;
    
            if (sectionTop < windowHeight * 0.7) { // 30% of the section is in view
                products.forEach(product => {
                    product.classList.add('appear');
                });
            }
        });
    }
});
// .....................................................for benefit Area...............................................................
document.addEventListener('DOMContentLoaded', function () {
    const section = document.getElementById('benefit-Area');
    const leftColumn = document.getElementById('leftColumn');
    const rightColumn = document.getElementById('rightColumn');
    if (window.innerWidth <= 576) { // Only for phones
        // Add the 'appear' class when the page loads
        leftColumn.classList.add('appear');
        rightColumn.classList.add('appear');
    }
    else {
        window.addEventListener('scroll', function () {
            const sectionTop = section.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;

            if (sectionTop < windowHeight * 0.7) { // 30% of the section is in view
                leftColumn.classList.add('appear');
                rightColumn.classList.add('appear');
            }
        });
    }

});
document.getElementById('contactForm').addEventListener('submit', function (event) {
    event.preventDefault();

    // Get form values
    const cafeName = document.getElementById('cafe-name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const city = document.getElementById('city').value;
    const message = document.getElementById('message').value;

    // Validation flag
    let isValid = true;

    // Cafe Name validation
    if (cafeName.trim() === '') {
        alert('Cafe Name is required.');
        isValid = false;
    }

    // Email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        alert('Please enter a valid email address.');
        isValid = false;
    }

    // Phone Number validation
    const phonePattern = /^\d{10}$/;
    if (!phonePattern.test(phone)) {
        alert('Please enter a valid 10-digit phone number.');
        isValid = false;
    }

    // City validation
    if (city.trim() === '') {
        alert('City is required.');
        isValid = false;
    }

    // Message validation
    if (message.trim() === '') {
        alert('Message is required.');
        isValid = false;
    }

    const formMessage = document.getElementById('formMessage');

    if (isValid) {
        // Prepare data to send
        const data = {
            cafe_name: cafeName,
            email: email,
            phone: phone,
            city: city,
            message: message
        };
// Send data to backend
fetch(`${BACKEND_URL}/submit-inquiry`, {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
})
        .then(async (response) => {
            const data = await response.json();
            if (!response.ok) {
                // 409 conflict
                if (response.status === 409) {
                    throw new Error(data.error || 'Duplicate entry');
                } else {
                    throw new Error('Network response was not ok');
                }
            }
            return data;
        })
        .then(data => {
            // Create popup overlay
            const popupOverlay = document.createElement('div');
            popupOverlay.style.position = 'fixed';
            popupOverlay.style.top = '0';
            popupOverlay.style.left = '0';
            popupOverlay.style.width = '100%';
            popupOverlay.style.height = '100%';
            popupOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
            popupOverlay.style.display = 'flex';
            popupOverlay.style.justifyContent = 'center';
            popupOverlay.style.alignItems = 'center';
            popupOverlay.style.zIndex = '1000';

            // Create popup container
            const popupContainer = document.createElement('div');
            popupContainer.style.backgroundColor = '#fff';
            popupContainer.style.padding = '20px 30px';
            popupContainer.style.borderRadius = '8px';
            popupContainer.style.boxShadow = '0 2px 10px rgba(0,0,0,0.3)';
            popupContainer.style.textAlign = 'center';
            popupContainer.style.maxWidth = '400px';
            popupContainer.style.fontFamily = 'Arial, sans-serif';

            // Create message element
            const messageElem = document.createElement('p');
            messageElem.textContent = 'Thanks for reaching out! We will get back to you shortly.';
            messageElem.style.fontSize = '18px';
            messageElem.style.marginBottom = '20px';
            messageElem.style.color = '#333';

            // Create close button
            const closeButton = document.createElement('button');
            closeButton.textContent = 'Close';
            closeButton.style.backgroundColor = '#007bff';
            closeButton.style.color = '#fff';
            closeButton.style.border = 'none';
            closeButton.style.padding = '10px 20px';
            closeButton.style.borderRadius = '5px';
            closeButton.style.cursor = 'pointer';
            closeButton.style.fontSize = '16px';

            closeButton.addEventListener('click', () => {
                document.body.removeChild(popupOverlay);
            });

            popupContainer.appendChild(messageElem);
            popupContainer.appendChild(closeButton);
            popupOverlay.appendChild(popupContainer);
            document.body.appendChild(popupOverlay);

            document.getElementById('contactForm').reset();
        })
        .catch(error => {
            formMessage.style.color = 'red';
            if (error.message.includes('already submitted')) {
                formMessage.textContent = error.message;
            } else {
                formMessage.textContent = 'There was an error submitting your inquiry. Please try again later.';
            }
            console.error('Error:', error);
        });
    }
});
// for navigation..................................................................................
function scrollToSection(section) {
    document.getElementById(section).scrollIntoView({
        behavior: 'smooth'
    });
    crossClick();
}
// reset form on page load
window.onload = function() {
    document.getElementById("contactForm").reset();
}
