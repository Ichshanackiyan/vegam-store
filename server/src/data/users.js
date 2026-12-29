// Demo accounts (seeded in both MongoDB and in-memory modes).
// DEMO ONLY — change/remove before any real deployment.
const demoUsers = [
  { name: 'Demo Customer', email: 'demo@vegam.in', password: 'demo1234', role: 'customer', phone: '9876543210', address: '12, MG Road', city: 'Chennai', pin: '600001' },
  { name: 'Vegam Admin', email: 'admin@vegam.in', password: 'admin1234', role: 'admin', phone: '9000000000', address: 'Vegam HQ, Anna Salai', city: 'Chennai', pin: '600002' },
];
module.exports = demoUsers;
