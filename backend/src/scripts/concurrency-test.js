// backend/src/scripts/concurrency-test.js
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

async function runConcurrencyTest() {
  console.log('\n' + '='.repeat(60));
  console.log('🧪 CONCURRENCY TEST - Double Booking Prevention');
  console.log('='.repeat(60) + '\n');

  try {
    // 1. Get a room
    console.log('1. Fetching rooms...');
    const roomsRes = await axios.get(`${API_URL}/rooms`);
    const room = roomsRes.data[0];
    console.log(`   Room: ${room.name}\n`);

    // 2. Test date (tomorrow)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const testDate = tomorrow.toISOString().split('T')[0];
    console.log(`2. Test Date: ${testDate}\n`);

    // 3. Find available slots (need 2 consecutive slots)
    console.log('3. Checking availability...');
    const availRes = await axios.get(`${API_URL}/rooms/${room._id}/availability`, {
      params: { date: testDate }
    });
    
    // Find 2 consecutive available slots
    let startSlot = null;
    for (let i = 0; i < availRes.data.slots.length - 1; i++) {
      if (availRes.data.slots[i].available && availRes.data.slots[i+1].available) {
        startSlot = availRes.data.slots[i].startTime;
        break;
      }
    }
    
    if (!startSlot) {
      console.log('   No 2 consecutive available slots found!');
      return;
    }
    
    const endSlot = getEndTime(startSlot, 60); // 60 minutes = 2 slots
    console.log(`   Target: ${startSlot} - ${endSlot} (2 slots, 1 hour)\n`);

    // 4. Send 10 concurrent requests
    console.log('4. Sending 10 concurrent booking requests...\n');
    
    const promises = [];
    for (let i = 0; i < 10; i++) {
      const bookingData = {
        roomId: room._id,
        date: testDate,
        slots: [startSlot, getNextSlot(startSlot)], // Send 2 slots
        bookedBy: {
          name: `Test User ${i}`,
          email: `test${i}@example.com`
        },
        title: `Concurrency Test ${i}`
      };
      
      promises.push(
        axios.post(`${API_URL}/bookings`, bookingData)
          .then(() => ({ success: true, status: 201 }))
          .catch(err => ({ 
            success: false, 
            status: err.response?.status || 500,
            error: err.response?.data?.error || err.message
          }))
      );
    }

    const start = Date.now();
    const results = await Promise.all(promises);
    const duration = Date.now() - start;

    // 5. Results
    const successCount = results.filter(r => r.success).length;
    const conflictCount = results.filter(r => r.status === 409).length;

    console.log('5. RESULTS:');
    console.log(`   Time taken: ${duration}ms`);
    console.log(`   ✅ Successful: ${successCount}`);
    console.log(`   ⚠️  Conflicts (409): ${conflictCount}`);
    console.log(`   ❌ Other errors: ${results.length - successCount - conflictCount}\n`);

    // 6. Verification
    if (successCount === 1) {
      console.log('🎉 TEST PASSED! ✅ Only one booking succeeded.');
      console.log('   Database-level unique index prevented double-booking!\n');
    } else if (successCount === 0) {
      console.log('⚠️  TEST INCONCLUSIVE: No bookings succeeded.');
      console.log('   First error:', results.find(r => !r.success)?.error);
    } else {
      console.log(`❌ TEST FAILED! ${successCount} bookings succeeded.`);
      console.log('   Double-booking prevention is NOT working!\n');
    }

    // 7. Show detailed results
    console.log('📋 Detailed results:');
    results.forEach((r, i) => {
      const icon = r.success ? '✅' : (r.status === 409 ? '⚠️' : '❌');
      console.log(`   ${icon} Request ${i+1}: ${r.status} ${r.error || ''}`);
    });

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('   Backend is not running on port 5000!');
    }
  }
}

// Helper functions
function getNextSlot(time) {
  const [hours, minutes] = time.split(':').map(Number);
  const newMinutes = minutes + 30;
  const newHours = hours + Math.floor(newMinutes / 60);
  const finalMinutes = newMinutes % 60;
  return `${newHours.toString().padStart(2, '0')}:${finalMinutes.toString().padStart(2, '0')}`;
}

function getEndTime(startTime, minutes) {
  let [hours, mins] = startTime.split(':').map(Number);
  let totalMins = mins + minutes;
  hours += Math.floor(totalMins / 60);
  totalMins = totalMins % 60;
  return `${hours.toString().padStart(2, '0')}:${totalMins.toString().padStart(2, '0')}`;
}

runConcurrencyTest();