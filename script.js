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
// Initially hide the dropdown content
document.querySelector(".dropdown-content").style.display = "none";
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
    if (window.innerWidth <= 576) { // Only for phones
        // Add the 'appear' class when the page loads
        products.forEach(product => {
            product.classList.add('appear');
        });
    }
    window.addEventListener('scroll', function () {
        const sectionTop = section.getBoundingClientRect().top;
        const windowHeight = window.innerHeight;

        if (sectionTop < windowHeight * 0.7) { // 30% of the section is in view
            products.forEach(product => {
                product.classList.add('appear');
            });
        }
    });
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
// contact now.............................................................................................................
// form validation
document.getElementById('contactForm').addEventListener('submit', function (event) {
    // Prevent the default form submission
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

    // If all inputs are valid, submit the form
    if (isValid) {
        alert('Form submitted successfully!');
        // You can uncomment the line below to actually submit the form
        this.submit();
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