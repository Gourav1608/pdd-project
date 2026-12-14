import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  stages: [
    { duration: '2m', target: 10 },   // Ramp up
    { duration: '5m', target: 50 },   // Stay at 50 users
    { duration: '2m', target: 100 },  // Ramp to 100
    { duration: '5m', target: 100 },  // Stay at 100
    { duration: '2m', target: 200 },  // Stress test
    { duration: '5m', target: 200 },  // Stay at 200
    { duration: '2m', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
  },
};

const errorRate = new Rate('errors');
const loginDuration = new Trend('login_duration');
const dashboardDuration = new Trend('dashboard_duration');
const apiDuration = new Trend('api_duration');
const wsConnectDuration = new Trend('ws_connect_duration');
const requestsTotal = new Counter('requests_total');

const TEST_USERS = Array.from({ length: 50 }, (_, i) => ({
  email: `testuser${i}@example.com`,
  password: 'TestPass123!',
}));

function getRandomUser() {
  return TEST_USERS[Math.floor(Math.random() * TEST_USERS.length)];
}

export function setup() {
  const healthCheck = http.get(`${BASE_URL}/api/health`);
  check(healthCheck, { 'health check ok': (r) => r.status === 200 });
  
  return { baseUrl: BASE_URL };
}

export default function (data) {
  const user = getRandomUser();
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  group('Authentication', () => {
    const loginStart = new Date();
    const loginRes = http.post(`${data.baseUrl}/api/auth/login`, JSON.stringify({
      email: user.email,
      password: user.password,
    }), { headers });
    
    loginDuration.add(new Date() - loginStart);
    requestsTotal.add(1);
    
    const loginOk = check(loginRes, {
      'login status 200': (r) => r.status === 200,
      'has token': (r) => r.json('token') !== undefined,
    });
    
    errorRate.add(!loginOk);
    
    if (!loginOk) return;
    
    const token = loginRes.json('token');
    headers['Authorization'] = `Bearer ${token}`;

    group('Dashboard', () => {
      const dashStart = new Date();
      const dashRes = http.get(`${data.baseUrl}/dashboard`, { headers });
      dashboardDuration.add(new Date() - dashStart);
      requestsTotal.add(1);
      
      check(dashRes, {
        'dashboard loads': (r) => r.status === 200,
      });
      errorRate.add(dashRes.status !== 200);
    });

    group('Accounts API', () => {
      const apiStart = new Date();
      const accountsRes = http.get(`${data.baseUrl}/api/accounts`, { headers });
      apiDuration.add(new Date() - apiStart);
      requestsTotal.add(1);
      
      check(accountsRes, {
        'accounts list ok': (r) => r.status === 200,
        'has accounts data': (r) => Array.isArray(r.json('data')),
      });
      errorRate.add(accountsRes.status !== 200);
    });

    group('Orders API', () => {
      const apiStart = new Date();
      const ordersRes = http.get(`${data.baseUrl}/api/orders`, { headers });
      apiDuration.add(new Date() - apiStart);
      requestsTotal.add(1);
      
      check(ordersRes, {
        'orders list ok': (r) => r.status === 200,
      });
      errorRate.add(ordersRes.status !== 200);
    });

    group('Analytics API', () => {
      const apiStart = new Date();
      const analyticsRes = http.get(`${data.baseUrl}/api/analytics/equity`, { headers });
      apiDuration.add(new Date() - apiStart);
      requestsTotal.add(1);
      
      check(analyticsRes, {
        'analytics ok': (r) => r.status === 200,
      });
      errorRate.add(analyticsRes.status !== 200);
    });

    group('Kill Switch Status', () => {
      const apiStart = new Date();
      const ksRes = http.get(`${data.baseUrl}/api/kill-switch/status`, { headers });
      apiDuration.add(new Date() - apiStart);
      requestsTotal.add(1);
      
      check(ksRes, {
        'kill switch status ok': (r) => r.status === 200,
      });
      errorRate.add(ksRes.status !== 200);
    });

    group('WebSocket Connection', () => {
      const wsStart = new Date();
      const wsUrl = data.baseUrl.replace('http', 'ws') + '/ws';
      
      const wsRes = http.get(wsUrl, {
        headers: {
          ...headers,
          'Upgrade': 'websocket',
          'Connection': 'Upgrade',
          'Sec-WebSocket-Version': '13',
          'Sec-WebSocket-Key': 'dGhlIHNhbXBsZSBub25jZQ==',
        },
      });
      
      wsConnectDuration.add(new Date() - wsStart);
      requestsTotal.add(1);
      
      check(wsRes, {
        'ws handshake': (r) => r.status === 101 || r.status === 200,
      });
      errorRate.add(!(wsRes.status === 101 || wsRes.status === 200));
    });

    group('Order Simulation', () => {
      const apiStart = new Date();
      const simRes = http.post(`${data.baseUrl}/api/orders/simulate`, JSON.stringify({
        symbol: 'EURUSD',
        side: 'buy',
        quantity: 1.0,
        type: 'market',
      }), { headers });
      
      apiDuration.add(new Date() - apiStart);
      requestsTotal.add(1);
      
      check(simRes, {
        'simulation ok': (r) => r.status === 200 || r.status === 201,
      });
      errorRate.add(!(simRes.status === 200 || simRes.status === 201));
    });
  });

  sleep(Math.random() * 3 + 1);
}

export function teardown(data) {
  console.log('Load test completed');
}