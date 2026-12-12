// ==========================================================
// booking.js — თარიღისა და დროის არჩევა:
//   • კალენდარი (წინა/შემდეგი თვე), წარსული დღეები გაუქმებულია
//   • თარიღის არჩევისას ჩნდება თავისუფალი დროები
//   • Next ჩართულია, როცა თარიღიც და დროც არჩეულია
//   • სერვისი მოდის მისამართიდან: booking.html?service=Ski%20Tour
// ==========================================================
(() => {
  'use strict';

  const grid = document.getElementById('cal-grid');
  if (!grid) return; // ეს გვერდი არ არის

  // ---------- სერვისები (იგივეა, რაც trail.html-ის ქარდებში) ----------
  // days: რომელ დღეებში არის ხელმისაწვდომი (0 = კვირა ... 6 = შაბათი)
  const SERVICES = {
    'Half Day Snowshoe': { days: [0, 1, 2, 3, 4, 5, 6], info: 'Mon, Tue, Wed, Thu, Fri, Sat, Sun · $80' },
    'Full Day Snowshoe': { days: [0, 1, 2, 3, 4, 5, 6], info: 'Mon, Tue, Wed, Thu, Fri, Sat, Sun · $120' },
    'Winter Walk': { days: [0, 1, 2, 3, 4, 5, 6], info: 'Mon, Tue, Wed, Thu, Fri, Sat, Sun · $40' },
    'Ski Tour': { days: [6], info: 'Sat · $120' }
  };

  const asked = new URLSearchParams(window.location.search).get('service');
  const serviceName = SERVICES[asked] ? asked : 'Full Day Snowshoe';
  const service = SERVICES[serviceName];

  document.getElementById('service-name').textContent = serviceName;
  document.getElementById('service-text').textContent = service.info;

  // ---------- ელემენტები ----------
  const monthLabel = document.getElementById('cal-month');
  const prevBtn = document.getElementById('cal-prev');
  const nextMonthBtn = document.getElementById('cal-next');
  const slotsTitle = document.getElementById('slots-title');
  const slotsGrid = document.getElementById('slots-grid');
  const nextBtn = document.getElementById('next-btn');
  const result = document.getElementById('result');

  // ---------- დროები: 10:30 am - 5:00 pm, ყოველ 30 წუთში ----------
  const SLOTS = [];
  for (let m = 10 * 60 + 30; m <= 17 * 60; m += 30) SLOTS.push(m);

  function formatTime(minutes) {
    const h24 = Math.floor(minutes / 60);
    const min = String(minutes % 60).padStart(2, '0');
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${min} ${h24 < 12 ? 'am' : 'pm'}`;
  }

  // ---------- მდგომარეობა ----------
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();
  let selectedDate = null; // არჩეული დღე (Date)
  let selectedSlot = null; // არჩეული დრო (წუთებში)

  const isOpen = (date) => date >= today && service.days.includes(date.getDay());

  // ---------- კალენდარი ----------
  function renderCalendar() {
    // ძველი დღეები წავშალოთ (დარჩეს მხოლოდ 7 დღის სათაური)
    grid.querySelectorAll('.cal__blank, .cal__day').forEach((el) => el.remove());

    monthLabel.textContent = new Date(viewYear, viewMonth, 1)
      .toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    // წინა თვეზე გადასვლა წარსულში არ შეიძლება
    prevBtn.disabled = viewYear === today.getFullYear() && viewMonth === today.getMonth();

    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    for (let i = 0; i < firstWeekday; i++) {
      const blank = document.createElement('span');
      blank.className = 'cal__blank';
      grid.appendChild(blank);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(viewYear, viewMonth, d);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal__day';
      btn.textContent = d;
      btn.setAttribute('aria-label', date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }));

      if (date < today) btn.classList.add('cal__day--past');
      if (isOpen(date)) {
        btn.classList.add('cal__day--open');
      } else {
        btn.disabled = true;
      }
      if (selectedDate && date.getTime() === selectedDate.getTime()) {
        btn.classList.add('cal__day--selected');
        btn.setAttribute('aria-pressed', 'true');
      }

      btn.addEventListener('click', () => selectDate(date));
      grid.appendChild(btn);
    }
  }

  function changeMonth(step) {
    const next = new Date(viewYear, viewMonth + step, 1);
    viewYear = next.getFullYear();
    viewMonth = next.getMonth();
    renderCalendar();
  }

  prevBtn.addEventListener('click', () => changeMonth(-1));
  nextMonthBtn.addEventListener('click', () => changeMonth(1));

  // ---------- დროები ----------
  function renderSlots() {
    slotsGrid.innerHTML = '';

    if (!selectedDate) {
      slotsTitle.textContent = 'Select a date';
      return;
    }

    slotsTitle.textContent = 'Availability for ' + selectedDate
      .toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    const isToday = selectedDate.getTime() === today.getTime();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    SLOTS.forEach((minutes) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot';
      btn.textContent = formatTime(minutes);

      // დღევანდელ დღეს გასული დროები გაუქმებულია
      if (isToday && minutes <= nowMinutes) btn.disabled = true;

      if (minutes === selectedSlot) {
        btn.classList.add('slot--selected');
        btn.setAttribute('aria-pressed', 'true');
      }

      btn.addEventListener('click', () => {
        selectedSlot = minutes;
        renderSlots();
        updateNext();
      });
      slotsGrid.appendChild(btn);
    });
  }

  function selectDate(date) {
    selectedDate = date;
    selectedSlot = null;
    renderCalendar();
    renderSlots();
    updateNext();
  }

  // ---------- Next ----------
  function updateNext() {
    nextBtn.disabled = !(selectedDate && selectedSlot !== null);
    result.textContent = '';
  }

    nextBtn.addEventListener('click', () => {
    // გადადის Booking Form გვერდზე; სერვისი, თარიღი (წწწწ-თთ-დდ) და დრო მისამართში გადაჰყვება
    const y = selectedDate.getFullYear();
    const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const d = String(selectedDate.getDate()).padStart(2, '0');
    const query = new URLSearchParams({
      service: serviceName,
      date: `${y}-${m}-${d}`,
      time: formatTime(selectedSlot)
    });
    window.location.href = `booking-form.html?${query.toString()}`;
  });

  // ---------- დასაწყისი: პირველი თავისუფალი დღე ავირჩიოთ ----------
  for (let i = 0; i < 60; i++) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    if (isOpen(date)) {
      viewYear = date.getFullYear();
      viewMonth = date.getMonth();
      selectedDate = date;
      break;
    }
  }

  renderCalendar();
  renderSlots();
  updateNext();
})();