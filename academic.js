/* Project galleries share the portfolio's accessible lightbox and keyboard controls. */
(() => {
  const root = document.querySelector('#laundrymate');
  const pick = id => root.querySelector('#lm-' + id);
  const groups = Array.from(root.querySelectorAll('.lm-group button'));
  // A screen belongs to a user view. Steps follow the order of a booking.
  const screens = [
    [0, 'home', 'The pick-up service', 'Customers can check services and prices before creating an account or signing in.'],
    [0, 'features', 'One booking, three views', 'A customer requests a pick-up, an admin assigns it and a staff member updates the job. The customer can follow the order in My Bookings.'],
    [0, 'prices', 'By weight or by item?', 'Wash & Fold and Wash & Iron use kilograms. Dry cleaning and comforters use an item count. Try switching services in the price calculator.'],
    [0, 'plans', 'Monthly plans', 'The pricing page presents Starter, Regular and Family options. The calculator uses individual bookings only.'],
    [1, 'register', 'A customer account', 'The public registration form asks for a name, email, phone number and password. Staff accounts have a separate entry point in the admin view.'],
    [1, 'customer', 'Book or track', 'Returning customers can start a pick-up or check a previous order from their dashboard.'],
    [1, 'services', 'Choose a service', 'Each card links the selected service to the booking form. A customer can also start with a blank form.'],
    [1, 'booking', 'Set the quantity', 'The form pairs the service with a quantity and a pick-up date. The instruction below the quantity field explains which unit to use.'],
    [1, 'pickup', 'Arrange collection', 'The customer adds a time, an address and any collection notes. Express handling adds RM5 to the order.'],
    [1, 'tracking', 'Follow the order', 'The tracker starts at Booked, then shows Picked Up, Washing, Delivery and Done. This example is still pending.'],
    [1, 'history', 'Payment and progress are separate', 'The RM33 order is pending and unpaid. The other example is cancelled and paid. That second case is why I would keep a refund decision separate from a cancellation.'],
    [2, 'admin', 'Review the queue', 'The dashboard brings waiting and completed orders together with shortcuts to accounts and reports.'],
    [2, 'assignment', 'Assign and update', 'An admin selects a staff member, the order stage and the payment status. Compare these fields with the staff progress form.'],
    [2, 'accounts', 'Manage accounts', 'The admin view separates customers, staff and inactive accounts. Its Add Staff action sits outside public registration.'],
    [2, 'report', 'Read the completion rate', 'The sample report shows four completed bookings out of eleven, rounded to 36%. Five remain open and two were cancelled.'],
    [3, 'jobs', 'Find the next job', 'The staff dashboard shows five assigned jobs. Four need attention and one is complete. The staff member can filter the queue.'],
    [3, 'progress', 'Update a job', 'The staff form offers a job stage and a Save Progress button. Payment is visible as a label, with changes reserved for the admin.'],
    [3, 'done', 'Check a completed job', 'The completed view shows the final job stage and a separate payment label. Customer details are omitted from these screenshots.']
  ];
  const keys = screens.map(([group, name, title, detail]) => {
    const key = 'laundrymate/' + name;
    albumData[key] = [key, 'LaundryMate · ' + groups[group].textContent, title, detail];
    return key;
  });
  let index = 0;
  function show(indexToShow) {
    index = (indexToShow + screens.length) % screens.length;
    const [group, , title, detail] = screens[index];
    groups.forEach((button, i) => button.setAttribute('aria-pressed', String(group === i)));
    const img = pick('shot');
    img.src = 'assets/' + keys[index] + '.webp';
    img.alt = 'LaundryMate · ' + groups[group].textContent + ' — ' + title;
    pick('open').setAttribute('aria-label', 'Enlarge ' + img.alt);
    pick('name').textContent = title;
    pick('caption').textContent = detail;
    pick('count').textContent = (index + 1) + ' / ' + screens.length;
  }
  groups.forEach((button, i) => button.onclick = () => show(screens.findIndex(s => s[0] === i)));
  pick('prev').onclick = () => show(index - 1);
  pick('next').onclick = () => show(index + 1);
  const enlarge = () => {
    viewer.addEventListener('close', () => show(cursor), {once:true});
    openViewer(keys, keys[index]);
  };
  pick('open').onclick = pick('view').onclick = enlarge;
  show(0);

  let qty = 5;
  function calculate() {
    const service = pick('service').selectedOptions[0];
    const rate = Number(service.value);
    const isWeight = service.dataset.unit === 'kg';
    const extra = pick('express').checked ? 5 : 0;
    const units = isWeight ? 'kg' : (qty === 1 ? 'item' : 'items');
    pick('unit').textContent = isWeight ? 'Weight (kg)' : 'Items';
    pick('qty').textContent = qty;
    pick('sub').disabled = qty <= 1;
    pick('add').disabled = qty >= 99;
    pick('rate').textContent = qty + ' ' + units + ' × RM' + rate;
    pick('base').textContent = 'RM' + qty * rate;
    pick('fee').textContent = 'RM' + extra;
    pick('total').value = 'RM' + (qty * rate + 3 + extra);
  }
  pick('add').onclick = () => { qty = Math.min(99, qty + 1); calculate(); };
  pick('sub').onclick = () => { qty = Math.max(1, qty - 1); calculate(); };
  pick('service').onchange = pick('express').onchange = calculate;
  window.addEventListener('pageshow', calculate);
  calculate();
})();

// Use the same viewer as the photo collection, with only the selected report excerpts.
(() => {
  const figures = {
  "projects/goactive": [
    "projects/goactive",
    "GoActive",
    "Event discovery",
    "ClubFeed lists approved events by category and gives students a way to submit an event. Figure 5.2(a), GoActive report, p. 4."
  ],
  "projects/events": [
    "projects/events",
    "GoActive",
    "My Events",
    "The student can review an upcoming registration and choose whether to cancel. Figure 5.2(c), GoActive report, p. 4."
  ],
  "projects/melon": [
    "projects/melon",
    "Melon-Lens",
    "On-device classification",
    "The scan screen lets the user load a photo and start the local model. Melon-Lens development report, p. 5."
  ],
  "projects/court": [
    "projects/court",
    "Badminton Court Booking System",
    "Booking and payment records",
    "The booking has its own status and time interval. Payment has a separate status and a booking reference. Sections 4.4–4.5, database report, p. 7."
  ],
  "projects/clinic": [
    "projects/clinic",
    "Smart Clinic Appointment System",
    "Earned value summary",
    "The team calculated a positive cost variance and a negative schedule variance for a simulated clinic project. Table 4, cost management report, printed p. 12."
  ]
};
  Object.assign(albumData, figures);
  const names = Object.keys(figures);
  document.querySelectorAll('[data-proof]').forEach(button => {
    button.addEventListener('click', () => openViewer(names, button.dataset.proof));
  });
  const checkbox = document.getElementById('power-proof');
  function example() {
    document.getElementById('power-result').textContent = checkbox.checked ? 'Evidence found' : 'Needs review';
    document.getElementById('gap-note').textContent = checkbox.checked
      ? 'The new sentence supports Power BI. The new analysis clears the gap and keeps the original result in the history.'
      : 'The first sentence supports SQL. I’d ask about Power BI before suggesting a course.';
  }
  checkbox.addEventListener('change', example);
  example();
  const panels = Array.from(document.querySelectorAll('#projects details'));
  let prior;
  window.addEventListener('beforeprint', () => {
    prior = panels.map(p => p.open);
    panels.forEach(p => p.open = true);
  });
  window.addEventListener('afterprint', () => {
    if (prior) panels.forEach((p, i) => p.open = prior[i]);
    prior = null;
  });
})();
