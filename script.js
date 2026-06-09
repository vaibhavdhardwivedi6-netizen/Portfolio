document.addEventListener('DOMContentLoaded', () => {
  // --- 1. Theme Toggle Logic ---
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const themeIcon = themeToggleBtn.querySelector('i');
  const body = document.body;

  // Check Local Storage for Theme
  const currentTheme = localStorage.getItem('theme');
  if (currentTheme) {
    if (currentTheme === 'dark') {
      body.classList.remove('light-mode');
      body.classList.add('dark-mode');
      themeIcon.classList.replace('fa-moon', 'fa-sun');
    }
  }

  themeToggleBtn.addEventListener('click', () => {
    body.classList.toggle('dark-mode');
    body.classList.toggle('light-mode');

    if (body.classList.contains('dark-mode')) {
      themeIcon.classList.replace('fa-moon', 'fa-sun');
      localStorage.setItem('theme', 'dark');
    } else {
      themeIcon.classList.replace('fa-sun', 'fa-moon');
      localStorage.setItem('theme', 'light');
    }
  });


  // --- 2. Scroll Reveal Animations (Intersection Observer) ---
  const revealElements = document.querySelectorAll('.reveal');

  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        // Unobserve if we only want it to animate once. 
        // For repeating animations on scroll up/down, keep it observed but comment next line out.
        // observer.unobserve(entry.target); 
      } else {
        // Remove class when out of view, to re-animate when scrolled back.
        entry.target.classList.remove('show');
      }
    });
  }, observerOptions);

  revealElements.forEach(el => observer.observe(el));


  // --- 3. Navbar Sticky Effect & active link ---
  const navbar = document.getElementById('navbar');
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    // Glassmorphism sticky effect via class
    if (window.scrollY > 50) {
      navbar.classList.add('nav-scrolled');
    } else {
      navbar.classList.remove('nav-scrolled');
    }

    // Active Link Highlighting
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (pageYOffset >= (sectionTop - sectionHeight / 3)) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href').includes(current)) {
        link.classList.add('active');
      }
    });
  });

  // --- 4. Form Validation ---
  const form = document.getElementById('contactForm');
  if (form) {
    const name = document.getElementById('name');
    const email = document.getElementById('email');
    const phone = document.getElementById('phone');
    const errorMsg = document.getElementById('errorMsg');
    const submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      errorMsg.style.display = 'none';

      // Name Validation
      if (name.value.trim() === "" || !isNaN(name.value)) {
        showError("Please enter a valid Name without numbers.");
        return;
      }

      // Email Validation (basic)
      if (email.value.trim() === "" || !email.value.includes('@')) {
        showError("Please enter a valid Email addressed.");
        return;
      }

      // Phone Validation (must be 10 digits)
      if (!/^[0-9]{10}$/.test(phone.value.trim())) {
        showError("Phone Number must contain exactly 10 digits.");
        return;
      }

      // Confirm submission
      errorMsg.style.display = 'none';

      // Change Button State to indicate sending
      const originalBtnHTML = submitBtn.innerHTML;
      submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Sending...';
      submitBtn.disabled = true;

      // We can simulate validation complete here before actually submitting. 
      setTimeout(() => {
        let yes = confirm("All Details look good. Are you sure you want to submit?");
        if (yes) {
          // Send to Pure Java Backend
          const formData = new URLSearchParams();
          formData.append("name", name.value);
          formData.append("email", email.value);
          formData.append("phone", phone.value);
          formData.append("message", document.getElementById('feedback').value);

          fetch('http://localhost:8080/api/contact', {
            method: 'POST',
            body: formData,
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
            }
          })
            .then(response => response.json())
            .then(data => {
              if (data.status === 'success') {
                alert("Message sent successfully!");
                form.reset();
              } else {
                showError("Error sending message: " + data.message);
              }
            })
            .catch(err => {
              showError("Could not connect to Java Server. Please make sure the backend is running.");
            })
            .finally(() => {
              submitBtn.innerHTML = originalBtnHTML;
              submitBtn.disabled = false;
            });

        } else {
          submitBtn.innerHTML = originalBtnHTML;
          submitBtn.disabled = false;
        }
      }, 500);
    });

    function showError(msg) {
      errorMsg.innerText = msg;
      errorMsg.style.display = 'block';

      // reset animation
      errorMsg.style.animation = 'none';
      setTimeout(() => {
        errorMsg.style.animation = '';
      }, 10);
    }
  }

  // --- 5. Typing Effect ---
  const typingElement = document.querySelector('.typing-text');
  if (typingElement) {
    const words = ["Professional Coder", "Full Stack Developer", "Web Enthusiast"];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function type() {
      const currentWord = words[wordIndex];
      if (isDeleting) {
        typingElement.innerText = currentWord.substring(0, charIndex - 1);
        charIndex--;
      } else {
        typingElement.innerText = currentWord.substring(0, charIndex + 1);
        charIndex++;
      }

      let typeSpeed = isDeleting ? 50 : 100;

      if (!isDeleting && charIndex === currentWord.length) {
        typeSpeed = 1500; // Pause at end of word
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        typeSpeed = 300; // Pause before typing next word
      }

      setTimeout(type, typeSpeed);
    }

    // Start typing effect slightly delayed
    setTimeout(type, 1000);
  }

  // --- 6. Scroll Progress Bar logic ---
  window.addEventListener('scroll', () => {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    const progressBar = document.getElementById("scrollProgress");
    if (progressBar) progressBar.style.width = scrolled + "%";
  });

  // --- 7. Custom Cursor logic ---
  const cursorFollower = document.querySelector('.cursor-follower');
  if (cursorFollower && window.innerWidth > 991) {
    document.addEventListener('mousemove', (e) => {
      cursorFollower.style.transform = `translate3d(${e.clientX - 12}px, ${e.clientY - 12}px, 0)`;
    });

    // Cursor effects on hover
    const interactiveElements = document.querySelectorAll('a, button, .glass-card');
    interactiveElements.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorFollower.style.transform += ' scale(1.5)';
        cursorFollower.style.backgroundColor = 'var(--accent)';
        cursorFollower.style.opacity = '0.3';
      });
      el.addEventListener('mouseleave', () => {
        cursorFollower.style.backgroundColor = 'var(--accent-soft)';
        cursorFollower.style.opacity = '1';
      });
    });
  }

  // --- 8. Back to Top Button logic ---
  const backToTopBtn = document.getElementById("backToTop");
  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300) {
        backToTopBtn.style.display = "block";
      } else {
        backToTopBtn.style.display = "none";
      }
    });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --- 9. Preloader logic ---
  window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    if (preloader) {
      preloader.classList.add('fade-out');
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 500);
    }
  });

  // --- 10. CV Download Alert (Placeholder) ---
  const downloadCV = document.getElementById('downloadCV');
  if (downloadCV) {
    downloadCV.addEventListener('click', (e) => {
      e.preventDefault();
      alert("Starting your Resume download... (Note: This is a placeholder, please link your actual PDF file here)");
    });
  }
});



