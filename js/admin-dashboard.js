import { auth } from './firebase.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js';

const modules=[
  ['Overview','admin.html','📊','Quick view of ministry activity and important items'],
  ['Previous Sunday Services','admin-sunday-services.html','▶','Add, publish and manage Sunday service recording links'],
  ['Content Manager','admin-platform.html','🗂️','Manage website content from one central place'],
  ['Prayer Requests','dashboard.html','🙏','Review, update and respond to prayer requests'],
  ['Events & Registrations','admin-registrations.html','📅','Manage events and registrations'],
  ['Branches','admin-branches.html','⛪','Manage church branches and branch information'],
  ['Website Settings','admin-settings.html','⚙️','Control church identity, links and public settings'],
  ['Updates','admin-updates.html','📣','Publish announcements and important updates'],
  ['Notifications','notifications.html','🔔','Review notification and communication settings']
];

onAuthStateChanged(auth,u=>{
  if(!u){location.href='admin-login.html';return;}
  document.getElementById('admin-status').textContent=`Signed in as ${u.email}`;
  document.getElementById('admin-modules').innerHTML=modules.map(([name,href,icon,desc])=>
    `<a class="card admin-module" href="${href}">
      <span class="admin-module-icon" aria-hidden="true">${icon}</span>
      <h3>${name}</h3><p>${desc}</p>
      <span class="admin-module-open">Open module →</span>
    </a>`).join('');
});
