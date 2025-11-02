# Weather API Test Plan

## Application Overview

The application involves testing a Weather API endpoint that retrieves current weather data for Sydney. The API integration needs to:
- Make HTTP requests to WeatherAPI.com
- Handle API authentication
- Process weather data response
- Extract and store specific temperature data

## Test Scenarios

### 1. Basic

#### 1.1 Valid API Key Authentication
**Steps:**
1. Send a request to `https://api.weatherapi.com/v1/current.json` with valid API key
2. Include required parameters (q=Sydney, aqi=no)
3. Send valid API request
4. Extract temperature data
5. Store temperature in results file
6. Verify file contents

**Expected Results:**
- Response status code should be 200 OK
- Response should contain valid JSON data
- Response should include current weather data for Sydney
- File should be created successfully
- Temperature data should be written correctly
- File should be in specified format
- Previous data should be handled according to requirements (append/overwrite)

