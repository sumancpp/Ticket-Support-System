const assert = require('node:assert/strict');

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:5000/api/v1';
const SEED_PASSWORD = process.env.SEED_PASSWORD || 'Password123!';

async function request(method, path, { token, body } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const json = await res.json();
  return { status: res.status, json };
}

async function runAcceptanceTests() {
  console.log(`Running acceptance tests against ${BASE_URL}\n`);

  const uniqueSuffix = Date.now();
  const customer1Email = `cust1.${uniqueSuffix}@helpdesk.local`;
  const customer2Email = `cust2.${uniqueSuffix}@helpdesk.local`;
  const testPassword = 'TestPassword123!';

  // 1. Register and log in as a customer -> ticket list opens (200)
  const reg1 = await request('POST', '/auth/register', {
    body: { name: 'Customer One', email: customer1Email, password: testPassword },
  });
  assert.equal(reg1.status, 201, 'Customer 1 registration should return 201');
  assert.equal(reg1.json.success, true);

  const login1 = await request('POST', '/auth/login', {
    body: { email: customer1Email, password: testPassword },
  });
  assert.equal(login1.status, 200, 'Customer 1 login should return 200');
  const customer1Token = login1.json.data.token;
  assert.ok(customer1Token, 'Customer 1 login should return JWT');

  const list1 = await request('GET', '/tickets', { token: customer1Token });
  assert.equal(list1.status, 200, 'Customer 1 ticket list should return 200');
  assert.equal(Array.isArray(list1.json.data), true);
  console.log('PASS 1: Register and log in as customer -> ticket list returns 200');

  // 2. Create a ticket -> appears with status 'open' (201)
  const created = await request('POST', '/tickets', {
    token: customer1Token,
    body: {
      title: `Acceptance Test Ticket ${uniqueSuffix}`,
      description: 'Testing end-to-end ticket workflow.',
      priority: 'high',
    },
  });
  assert.equal(created.status, 201, 'Create ticket should return 201');
  assert.equal(created.json.data.status, 'open', 'New ticket status should be open');
  const ticketId = created.json.data._id;
  assert.ok(ticketId, 'Created ticket should have _id');
  console.log('PASS 2: Create ticket -> status is open (201)');

  // 3. Second customer opens that ticket by ID -> returns 404
  const reg2 = await request('POST', '/auth/register', {
    body: { name: 'Customer Two', email: customer2Email, password: testPassword },
  });
  assert.equal(reg2.status, 201);
  const customer2Token = reg2.json.data.token;

  const otherGet = await request('GET', `/tickets/${ticketId}`, { token: customer2Token });
  assert.equal(otherGet.status, 404, 'Second customer accessing another ticket must get 404');
  assert.equal(otherGet.json.success, false);
  console.log('PASS 3: Second customer opening ticket by ID returns 404');

  // 4. Customer calls the assign API -> returns 403
  const custAssign = await request('PATCH', `/tickets/${ticketId}/assign`, {
    token: customer1Token,
    body: { agentId: '507f1f77bcf86cd799439011' },
  });
  assert.equal(custAssign.status, 403, 'Customer calling assign API must get 403');
  assert.equal(custAssign.json.success, false);
  console.log('PASS 4: Customer calling assign API returns 403');

  // 5. Admin assigns the ticket to an agent -> agent sees it in list (200)
  const adminLogin = await request('POST', '/auth/login', {
    body: { email: 'admin@helpdesk.local', password: SEED_PASSWORD },
  });
  assert.equal(adminLogin.status, 200, 'Seeded admin login should return 200');
  const adminToken = adminLogin.json.data.token;

  const agentsRes = await request('GET', '/users?role=agent', { token: adminToken });
  assert.equal(agentsRes.status, 200);
  assert.ok(agentsRes.json.data.length > 0, 'At least one seeded agent must exist');
  const agentId = agentsRes.json.data[0]._id;

  const assignRes = await request('PATCH', `/tickets/${ticketId}/assign`, {
    token: adminToken,
    body: { agentId },
  });
  assert.equal(assignRes.status, 200, 'Admin assigning ticket to agent should return 200');
  assert.equal(assignRes.json.data.assignee._id, agentId);

  const agentLogin = await request('POST', '/auth/login', {
    body: { email: 'agent@helpdesk.local', password: SEED_PASSWORD },
  });
  assert.equal(agentLogin.status, 200, 'Seeded agent login should return 200');
  const agentToken = agentLogin.json.data.token;

  const agentList = await request('GET', '/tickets', { token: agentToken });
  assert.equal(agentList.status, 200);
  assert.ok(
    agentList.json.data.some((t) => t._id === ticketId),
    'Assigned ticket should appear in agent ticket list'
  );
  console.log('PASS 5: Admin assigns ticket to agent -> agent sees it in list (200)');

  // 6. Agent and customer exchange replies -> both see them in chronological order
  const agentReply = await request('POST', `/tickets/${ticketId}/replies`, {
    token: agentToken,
    body: { message: 'Hello, I am reviewing your ticket.' },
  });
  assert.equal(agentReply.status, 201);

  const custReply = await request('POST', `/tickets/${ticketId}/replies`, {
    token: customer1Token,
    body: { message: 'Thanks! Here is extra context.' },
  });
  assert.equal(custReply.status, 201);

  const repliesForAgent = await request('GET', `/tickets/${ticketId}/replies`, { token: agentToken });
  const repliesForCust = await request('GET', `/tickets/${ticketId}/replies`, {
    token: customer1Token,
  });
  assert.equal(repliesForAgent.status, 200);
  assert.equal(repliesForCust.status, 200);
  assert.equal(repliesForAgent.json.data.length, 2);
  assert.equal(repliesForCust.json.data.length, 2);
  assert.equal(repliesForCust.json.data[0].message, 'Hello, I am reviewing your ticket.');
  assert.equal(repliesForCust.json.data[1].message, 'Thanks! Here is extra context.');
  console.log('PASS 6: Agent and customer exchange replies in chronological order');

  // 7. Move 'open' directly to 'closed' -> returns 400
  const invalidTransition = await request('PATCH', `/tickets/${ticketId}/status`, {
    token: agentToken,
    body: { status: 'closed' },
  });
  assert.equal(invalidTransition.status, 400, 'open -> closed must return 400');
  console.log('PASS 7: Moving open directly to closed returns 400');

  // 8. Move through in_progress -> resolved -> closed -> succeeds; replies then blocked with 400
  const toInProgress = await request('PATCH', `/tickets/${ticketId}/status`, {
    token: agentToken,
    body: { status: 'in_progress' },
  });
  assert.equal(toInProgress.status, 200);
  assert.equal(toInProgress.json.data.status, 'in_progress');

  const toResolved = await request('PATCH', `/tickets/${ticketId}/status`, {
    token: agentToken,
    body: { status: 'resolved' },
  });
  assert.equal(toResolved.status, 200);
  assert.equal(toResolved.json.data.status, 'resolved');

  const toClosed = await request('PATCH', `/tickets/${ticketId}/status`, {
    token: agentToken,
    body: { status: 'closed' },
  });
  assert.equal(toClosed.status, 200);
  assert.equal(toClosed.json.data.status, 'closed');

  const blockedReply = await request('POST', `/tickets/${ticketId}/replies`, {
    token: customer1Token,
    body: { message: 'Replying after close' },
  });
  assert.equal(blockedReply.status, 400, 'Replying to a closed ticket must return 400');
  console.log('PASS 8: in_progress -> resolved -> closed succeeds; replies blocked with 400');

  // 9. Call a protected API without a token -> returns 401
  const noAuth = await request('GET', '/tickets');
  assert.equal(noAuth.status, 401, 'Protected API without token must return 401');
  console.log('PASS 9: Protected API without token returns 401');

  console.log('\nAll 9 acceptance tests passed!');
}

runAcceptanceTests().catch((err) => {
  console.error('\nAcceptance test failed:', err.message);
  process.exit(1);
});
