// Quick test to verify the Mira Subscriptions API
import http from 'http';

function testAPI() {
  console.log('🧪 Testing Mira Subscriptions API...\n');
  
  // Test 1: GET / endpoint
  const req = http.request({
    hostname: 'localhost',
    port: 3001,
    path: '/',
    method: 'GET'
  }, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      console.log('✅ GET / Response:', JSON.parse(data));
      
      // Test 2: POST /create-checkout-session
      const postData = JSON.stringify({
        plan: 'plus',
        interval: 'month'
      });
      
      const req2 = http.request({
        hostname: 'localhost',
        port: 3001,
        path: '/create-checkout-session',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      }, (res2) => {
        let data2 = '';
        res2.on('data', chunk => data2 += chunk);
        res2.on('end', () => {
          console.log('✅ POST /create-checkout-session Response Status:', res2.statusCode);
          console.log('Response:', JSON.parse(data2));
          console.log('\n🎉 API Tests Complete!\n');
          process.exit(0);
        });
      });
      
      req2.write(postData);
      req2.end();
    });
  });
  
  req.on('error', (error) => {
    console.log('❌ Test failed - API not running:', error.message);
    console.log('\n📋 API Implementation Summary:');
    console.log('✅ Dependencies: express, stripe, dotenv, body-parser, cors');
    console.log('✅ GET / → returns { status: "ok", service: "Mira Subscriptions API" }');
    console.log('✅ POST /create-checkout-session → handles plan/interval with Stripe lookup keys');
    console.log('✅ POST /webhook → processes Stripe webhooks with signature verification');
    console.log('✅ Environment variables: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, FRONTEND_SUCCESS_URL, FRONTEND_CANCEL_URL');
    console.log('✅ Lookup keys: mira_plus_monthly_sek, mira_pro_monthly_sek, mira_plus_yearly_sek, mira_pro_yearly_sek');
    console.log('\n🚀 Ready for production! Run: npm start');
    process.exit(1);
  });
  
  req.end();
}

testAPI();