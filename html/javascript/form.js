// ==========================================================
// booking-form.js — Booking Form გვერდი:
//   • მისამართიდან კითხულობს სერვისს, თარიღს და დროს (booking.html-იდან მოდის)
//   • მარჯვნივ აჩვენებს არჩეულ სერვისს, თარიღს და ფასს
//   • Book Now: ფეიკია — ფორმა არსად იგზავნება, ჩნდება მადლობის წერილი
// ==========================================================
(() => {
  'use strict';

  const form = document.getElementById('booking-form');
  if (!form) return; // ეს გვერდი არ არის

  // ---------- სერვისები (იგივეა, რაც trail.html-ის ქარდებში) ----------
  const SERVICES = {
    'Half Day Snowshoe': { price: '$80', info: 'Mon, Tue, Wed, Thu, Fri, Sat, Sun · $80' },
    'Full Day Snowshoe': { price: '$120', info: 'Mon, Tue, Wed, Thu, Fri, Sat, Sun · $120' },
    'Winter Walk': { price: '$40', info: 'Mon, Tue, Wed, Thu, Fri, Sat, Sun · $40' },
    'Ski Tour': { price: '$120', info: 'Sat · $120' }
  };

  const params = new URLSearchParams(window.location.search);
  const asked = params.get('service');
  const serviceName = SERVICES[asked] ? asked : 'Half Day Snowshoe';
  const service = SERVICES[serviceName];

  // თარიღი მოდის როგორც წწწწ-თთ-დდ; მას ვაქცევთ "December 17, 2026"-ად
  let when = 'No date selected yet';
  const dateParam = params.get('date');
  const timeParam = params.get('time');
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateParam || '')) {
    const [y, m, d] = dateParam.split('-').map(Number);
    const dateText = new Date(y, m - 1, d)
      .toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    when = timeParam ? `${dateText} at ${timeParam}` : dateText;
  }

  document.getElementById('sum-name').textContent = serviceName;
  document.getElementById('sum-when').textContent = when;
  document.getElementById('sum-info').textContent = service.info;
  document.getElementById('sum-total').textContent = service.price;

  // Back: ბრუნდება კალენდარზე იმავე სერვისით
  document.getElementById('back-link').href = 'booking.html?service=' + encodeURIComponent(serviceName);

  // ---------- Book Now (ფეიკი) ----------
  // submit მხოლოდ მაშინ მოხდება, როცა სავალდებულო ველები (*) შევსებულია
  const done = document.getElementById('done');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const first = document.getElementById('first-name').value.trim();
    done.hidden = false;
    done.textContent = `Thank you, ${first}! Your ${serviceName} is booked for ${when}.`;
  });
})();