const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://xpromo.com.au';
const TEST_NAME = 'dreamhighisAscammer';
const TEST_EMAIL = 'dreamhighisAscammer@pay.dkfj';

const availableImages = [
  'Xpro-logo1.png',
  'Xpro-logo2.png',
  'product1.jpg',
  'product2.jpg',
  'product3.jpg',
  'cap.png',
  'home/1.png',
];

function getRandomPhone() {
  return `0${Math.floor(Math.random() * 900000000) + 100000000}`;
}

function getRandomImage() {
  return availableImages[Math.floor(Math.random() * availableImages.length)];
}

async function uploadLogo() {
  try {
    const imageFile = getRandomImage();
    const imagePath = path.join(__dirname, '..', 'public', 'images', imageFile);
    
    if (!fs.existsSync(imagePath)) {
      return null;
    }

    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    const ext = path.extname(imageFile).toLowerCase().replace('.', '');
    const mimeType = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : ext === 'png' ? 'image/png' : 'image/png';
    const imageData = `data:${mimeType};base64,${base64Image}`;

    const response = await fetch(`${BASE_URL}/api/projects/upload-logo`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ image: imageData }),
    });

    if (response.ok) {
      const data = await response.json();
      return data.url;
    } else {
      return null;
    }
  } catch (error) {
    return null;
  }
}

async function createProject() {
  try {
    const logoUrl = await uploadLogo();
    
    const projectData = {
      projectFor: 'Load testing submission',
      budget: '500-1000',
      quantity: Math.floor(Math.random() * 1000) + 50,
      noDeadline: true,
      logo: logoUrl || '',
      specialInstructions: 'Automated load test',
      name: TEST_NAME,
      company: '',
      phone: getRandomPhone(),
      email: TEST_EMAIL,
    };

    const response = await fetch(`${BASE_URL}/api/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(projectData),
    });

    if (response.ok) {
      console.log(`✓ Project created`);
      return true;
    } else {
      const errorText = await response.text();
      console.error(`✗ Project failed: ${response.status}`);
      return false;
    }
  } catch (error) {
    console.error(`✗ Project error: ${error.message}`);
    return false;
  }
}

async function sendQuoteEmail() {
  try {
    const quoteData = {
      products: [
        {
          name: 'Test Product 1',
          quantity: Math.floor(Math.random() * 100) + 10,
          price: (Math.random() * 50 + 10).toFixed(2),
          decoration: 'Screen Printing',
          color: 'Red',
        },
        {
          name: 'Test Product 2',
          quantity: Math.floor(Math.random() * 100) + 10,
          price: (Math.random() * 50 + 10).toFixed(2),
          decoration: 'Embroidery',
          color: 'Blue',
        },
      ],
      name: TEST_NAME,
      company: '',
      email: TEST_EMAIL,
      phone: getRandomPhone(),
      totalAmount: (Math.random() * 1000 + 100).toFixed(2),
      submissionDate: new Date().toISOString(),
    };

    const response = await fetch(`${BASE_URL}/api/send-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(quoteData),
    });

    if (response.ok) {
      console.log(`✓ Quote email sent`);
      return true;
    } else {
      const errorText = await response.text();
      console.error(`✗ Email failed: ${response.status}`);
      return false;
    }
  } catch (error) {
    console.error(`✗ Email error: ${error.message}`);
    return false;
  }
}

async function runLoadTest() {
  console.log('Starting load test...');
  console.log(`Target: ${BASE_URL}`);
  console.log(`Name: ${TEST_NAME}`);
  console.log(`Email: ${TEST_EMAIL}`);
  console.log('---\n');

  let projectCount = 0;
  let emailCount = 0;
  let projectSuccess = 0;
  let emailSuccess = 0;

  const interval = setInterval(async () => {
    const shouldCreateProject = Math.random() > 0.3;
    
    if (shouldCreateProject) {
      projectCount++;
      console.log(`[${new Date().toLocaleTimeString()}] Request ${projectCount}: Creating project...`);
      const success = await createProject();
      if (success) projectSuccess++;
    } else {
      emailCount++;
      console.log(`[${new Date().toLocaleTimeString()}] Request ${emailCount}: Sending quote email...`);
      const success = await sendQuoteEmail();
      if (success) emailSuccess++;
    }

    console.log(`Stats: Projects ${projectSuccess}/${projectCount} | Emails ${emailSuccess}/${emailCount}\n`);
  }, 2000);

  process.on('SIGINT', () => {
    console.log('\n\nStopping load test...');
    clearInterval(interval);
    console.log(`Final Stats:`);
    console.log(`Projects: ${projectSuccess}/${projectCount} successful`);
    console.log(`Emails: ${emailSuccess}/${emailCount} successful`);
    process.exit(0);
  });
}

runLoadTest();

