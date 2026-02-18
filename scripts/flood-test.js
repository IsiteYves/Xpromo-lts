const BASE_URL = 'https://xpromo.com.au';

const endpoints = [
  '/api/products?page=1&limit=20',
  '/api/products?page=1&limit=20&category=Apparel',
  '/api/products?page=1&limit=1000&category=Office&sort=-isPopular',
  '/api/categories',
  '/api/brands',
  '/api/colors?isActive=true',
];

let totalRequests = 0;
let successfulRequests = 0;
let failedRequests = 0;
let totalResponseTime = 0;
let minResponseTime = Infinity;
let maxResponseTime = 0;
const responseTimes = [];

async function makeRequest() {
  const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
  const url = `${BASE_URL}${endpoint}`;
  const startTime = Date.now();
  
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    const responseTime = Date.now() - startTime;
    totalRequests++;
    totalResponseTime += responseTime;
    responseTimes.push(responseTime);
    
    if (responseTime < minResponseTime) minResponseTime = responseTime;
    if (responseTime > maxResponseTime) maxResponseTime = responseTime;
    
    if (response.ok) {
      successfulRequests++;
    } else {
      failedRequests++;
      console.log(`❌ Failed: ${endpoint} - Status: ${response.status} - Time: ${responseTime}ms`);
    }
    
    return { success: response.ok, responseTime, status: response.status };
  } catch (error) {
    const responseTime = Date.now() - startTime;
    totalRequests++;
    failedRequests++;
    console.log(`❌ Error: ${endpoint} - ${error.message} - Time: ${responseTime}ms`);
    return { success: false, responseTime, error: error.message };
  }
}

function printStats() {
  const avgResponseTime = totalRequests > 0 ? (totalResponseTime / totalRequests).toFixed(2) : 0;
  const successRate = totalRequests > 0 ? ((successfulRequests / totalRequests) * 100).toFixed(2) : 0;
  
  const sortedTimes = [...responseTimes].sort((a, b) => a - b);
  const p95 = sortedTimes.length > 0 
    ? sortedTimes[Math.floor(sortedTimes.length * 0.95)] 
    : 0;
  
  console.log('\n📊 Current Stats:');
  console.log(`Total Requests: ${totalRequests}`);
  console.log(`Successful: ${successfulRequests} (${successRate}%)`);
  console.log(`Failed: ${failedRequests}`);
  console.log(`Avg Response Time: ${avgResponseTime}ms`);
  console.log(`Min: ${minResponseTime === Infinity ? 0 : minResponseTime}ms | Max: ${maxResponseTime}ms`);
  console.log(`P95: ${p95}ms`);
  console.log('---\n');
}

async function floodServer(config = {}) {
  const {
    concurrentRequests = 50,
    requestsPerSecond = 20,
    durationSeconds = 300,
  } = config;

  console.log('🚀 Starting Server Flood Test');
  console.log(`Target: ${BASE_URL}`);
  console.log(`Concurrent Requests: ${concurrentRequests}`);
  console.log(`Requests/Second: ${requestsPerSecond}`);
  console.log(`Duration: ${durationSeconds} seconds (${durationSeconds / 60} minutes)`);
  console.log('Press Ctrl+C to stop early\n');
  console.log('---\n');

  const startTime = Date.now();
  const endTime = startTime + (durationSeconds * 1000);
  
  const requestPromises = [];
  
  for (let i = 0; i < concurrentRequests; i++) {
    const requestLoop = async () => {
      while (Date.now() < endTime) {
        await makeRequest();
        const delay = 1000 / requestsPerSecond;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    };
    requestPromises.push(requestLoop());
  }

  const statsInterval = setInterval(() => {
    printStats();
  }, 10000);

  await Promise.all(requestPromises);
  
  clearInterval(statsInterval);
  
  console.log('\n✅ Test Complete!\n');
  printStats();
  
  if (failedRequests > totalRequests * 0.1) {
    console.log('⚠️  WARNING: High failure rate detected! Server may be struggling.');
  }
  
  if (maxResponseTime > 5000) {
    console.log('⚠️  WARNING: Very slow response times detected! Server may be overloaded.');
  }
  
  if (successRate > 95 && maxResponseTime < 3000) {
    console.log('✅ Server handled the load well!');
  }
}

const args = process.argv.slice(2);
const config = {
  concurrentRequests: parseInt(args[0]) || 50,
  requestsPerSecond: parseFloat(args[1]) || 20,
  durationSeconds: parseInt(args[2]) || 300,
};

floodServer(config).catch(console.error);


