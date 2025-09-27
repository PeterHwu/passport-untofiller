document.addEventListener('DOMContentLoaded', function() {
  // Demo data
  const demoData = {
    name: 'John Smith',
    firstName: 'John',
    lastName: 'Smith',
    birthday: '1985-01-15',
    email: 'john.smith@example.com',
    phone: '555-123-4567',
    address: '123 Main St',
    city: 'New York',
    state: 'NY',
    zip: '10001',
    country: 'USA'
  };
  
  // Display demo data in popup
  document.getElementById('demo-name').textContent = demoData.name;
  document.getElementById('demo-birthday').textContent = formatDate(demoData.birthday);
  document.getElementById('demo-email').textContent = demoData.email;
  
  // Fill form button click handler
  document.getElementById('fill-button').addEventListener('click', function() {
    // Inject the content script
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      chrome.scripting.executeScript({
        target: {tabId: tabs[0].id},
        function: fillFormWithDemoData,
        args: [demoData]
      });
    });
    
    // Close the popup
    window.close();
  });
  
  // Format date for display
  function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  }
});

// This function will be injected into the page
function fillFormWithDemoData(data) {
  console.log('Auto-filling form with demo data:', data);
  
  // Map of field types to selectors and values
  const fieldMap = [
    // Name fields
    {selectors: ['input[name*="name" i][type="text"]', 'input[id*="name" i][type="text"]', 'input[placeholder*="name" i]'], value: data.name},
    {selectors: ['input[name*="first" i][type="text"]', 'input[id*="first" i][type="text"]', 'input[placeholder*="first" i]'], value: data.firstName},
    {selectors: ['input[name*="last" i][type="text"]', 'input[id*="last" i][type="text"]', 'input[placeholder*="last" i]'], value: data.lastName},
    
    // Birthday fields
    {selectors: ['input[type="date"]', 'input[name*="birth" i][type="text"]', 'input[id*="birth" i][type="text"]'], value: data.birthday},
    
    // Email fields
    {selectors: ['input[type="email"]', 'input[name*="email" i]', 'input[id*="email" i]', 'input[placeholder*="email" i]'], value: data.email},
    
    // Phone fields
    {selectors: ['input[type="tel"]', 'input[name*="phone" i]', 'input[id*="phone" i]', 'input[placeholder*="phone" i]'], value: data.phone},
    
    // Address fields
    {selectors: ['input[name*="address" i]', 'input[id*="address" i]', 'input[placeholder*="address" i]'], value: data.address},
    {selectors: ['input[name*="city" i]', 'input[id*="city" i]', 'input[placeholder*="city" i]'], value: data.city},
    {selectors: ['input[name*="state" i]', 'input[id*="state" i]', 'input[placeholder*="state" i]'], value: data.state},
    {selectors: ['input[name*="zip" i]', 'input[id*="zip" i]', 'input[name*="postal" i]', 'input[id*="postal" i]'], value: data.zip},
    {selectors: ['input[name*="country" i]', 'input[id*="country" i]', 'input[placeholder*="country" i]'], value: data.country}
  ];
  
  // Fill each field type
  fieldMap.forEach(field => {
    for (const selector of field.selectors) {
      const elements = document.querySelectorAll(selector);
      if (elements.length > 0) {
        elements.forEach(element => {
          element.value = field.value;
          // Trigger input event to notify the page that the value has changed
          element.dispatchEvent(new Event('input', { bubbles: true }));
          element.dispatchEvent(new Event('change', { bubbles: true }));
        });
      }
    }
  });
  
  // Handle date fields that might be split into month/day/year
  const monthFields = document.querySelectorAll('select[name*="month" i], select[id*="month" i]');
  const dayFields = document.querySelectorAll('select[name*="day" i], select[id*="day" i]');
  const yearFields = document.querySelectorAll('select[name*="year" i], select[id*="year" i]');
  
  if (data.birthday && (monthFields.length > 0 || dayFields.length > 0 || yearFields.length > 0)) {
    const [year, month, day] = data.birthday.split('-');
    
    monthFields.forEach(field => {
      field.value = parseInt(month, 10).toString();
      field.dispatchEvent(new Event('change', { bubbles: true }));
    });
    
    dayFields.forEach(field => {
      field.value = parseInt(day, 10).toString();
      field.dispatchEvent(new Event('change', { bubbles: true }));
    });
    
    yearFields.forEach(field => {
      field.value = year;
      field.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }
  
  console.log('Form auto-fill complete!');
  
  // Show a success message
  const successMsg = document.createElement('div');
  successMsg.textContent = 'Form filled with demo data!';
  successMsg.style.position = 'fixed';
  successMsg.style.top = '10px';
  successMsg.style.left = '50%';
  successMsg.style.transform = 'translateX(-50%)';
  successMsg.style.backgroundColor = '#4CAF50';
  successMsg.style.color = 'white';
  successMsg.style.padding = '10px 20px';
  successMsg.style.borderRadius = '4px';
  successMsg.style.zIndex = '9999';
  document.body.appendChild(successMsg);
  
  // Remove the message after 3 seconds
  setTimeout(() => {
    successMsg.remove();
  }, 3000);
}
