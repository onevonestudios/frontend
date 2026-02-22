const fs = require('fs');
const glob = require('glob');

const files = [
  'app/dashboard/page.tsx',
  'components/dashboard/DashboardRightSidebar.tsx',
  'components/dashboard/WelcomeJourney.tsx',
  'components/dashboard/DashboardHeader.tsx',
  'components/dashboard/DashboardSidebar.tsx'
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');

  // Remove absolute blurred divs
  content = content.replace(/[ \t]*<div className="absolute[^>]*blur-\[[0-9]+px\][^>]*" \/>\n?/g, '');

  // Remove backdrop-blur-* classes
  content = content.replace(/\s*backdrop-blur-[a-z]+/g, '');

  // Replace bg-card/60 or bg-card/80 with bg-card
  content = content.replace(/bg-card\/(60|70|80|40)/g, 'bg-card');

  fs.writeFileSync(file, content, 'utf8');
  console.log('Processed', file);
});
